package com.kuralmindai.service.admin;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.kuralmindai.entity.Kural;
import com.kuralmindai.repository.KuralRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@RequiredArgsConstructor
@Slf4j
public class SimpleMeaningGeneratorService {

    private final KuralRepository kuralRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${app.groq.api-key}")
    private String apiKey;

    @Value("${app.groq.model:llama-3.1-8b-instant}")
    private String model;

    @Value("${app.groq.base-url:https://api.groq.com/openai/v1}")
    private String baseUrl;

    // How long to pause between Groq calls to stay within the 6,000 tokens/min free limit.
    // Each call uses ~150 tokens in + ~30 tokens out = ~180 tokens. At 6000/min that's
    // 33 calls/min max. 2 seconds between calls = 30 calls/min — safely under the limit.
    private static final long DELAY_MS_BETWEEN_CALLS = 2000;

    /**
     * Generates simple English meanings for all Kurals that don't already have one,
     * and writes them back into thirukkural.json on disk.
     *
     * @return summary map with processed/skipped/failed counts
     */
    public Map<String, Object> generateAndPersist() {
        List<Kural> allKurals = kuralRepository.getAllKurals();
        AtomicInteger processed = new AtomicInteger(0);
        AtomicInteger skipped = new AtomicInteger(0);
        AtomicInteger failed = new AtomicInteger(0);

        log.info("Starting simple meaning generation for {} Kurals.", allKurals.size());

        // Load the raw JSON so we can patch it and save back
        JsonNode rootNode;
        try {
            ClassPathResource resource = new ClassPathResource("thirukkural.json");
            try (InputStream is = resource.getInputStream()) {
                rootNode = objectMapper.readTree(is);
            }
        } catch (Exception e) {
            log.error("Failed to read thirukkural.json", e);
            return Map.of("error", "Could not read thirukkural.json: " + e.getMessage());
        }

        // Build a lookup map from kural number -> JsonNode object (mutable)
        Map<Integer, ObjectNode> nodeByNumber = new HashMap<>();
        ArrayNode kuralArray = (ArrayNode) rootNode.get("kural");
        for (JsonNode node : kuralArray) {
            int number = node.get("Number").asInt();
            nodeByNumber.put(number, (ObjectNode) node);
        }

        for (Kural kural : allKurals) {
            ObjectNode node = nodeByNumber.get(kural.getId());
            if (node == null) {
                log.warn("No JSON node found for Kural #{}", kural.getId());
                failed.incrementAndGet();
                continue;
            }

            // Skip if already generated
            if (node.has("simpleMeaning") && !node.get("simpleMeaning").asText().isBlank()) {
                skipped.incrementAndGet();
                continue;
            }

            String simpleMeaning = callGroqForSimpleMeaning(kural);
            if (simpleMeaning == null || simpleMeaning.isBlank()) {
                log.warn("Groq returned empty simple meaning for Kural #{}", kural.getId());
                failed.incrementAndGet();
            } else {
                node.put("simpleMeaning", simpleMeaning);
                processed.incrementAndGet();
                log.info("Kural #{} — simple meaning generated ({} chars)", kural.getId(), simpleMeaning.length());
            }

            // Also update the in-memory Kural so callers see the new value immediately
            kural.setSimpleMeaning(simpleMeaning);

            // Rate-limit pause
            try {
                Thread.sleep(DELAY_MS_BETWEEN_CALLS);
            } catch (InterruptedException ie) {
                Thread.currentThread().interrupt();
                log.warn("Generation interrupted at Kural #{}", kural.getId());
                break;
            }
        }

        // Write the updated JSON back to disk
        try {
            Path targetPath = resolveWritablePath();
            objectMapper.writerWithDefaultPrettyPrinter().writeValue(targetPath.toFile(), rootNode);
            log.info("Saved updated thirukkural.json to {}", targetPath);
        } catch (Exception e) {
            log.error("Failed to write updated thirukkural.json", e);
            return Map.of(
                    "error", "Generated meanings but failed to save: " + e.getMessage(),
                    "processed", processed.get(),
                    "skipped", skipped.get(),
                    "failed", failed.get()
            );
        }

        return Map.of(
                "status", "complete",
                "processed", processed.get(),
                "skipped", skipped.get(),
                "failed", failed.get(),
                "total", allKurals.size()
        );
    }

    /**
     * Returns the progress count for how many Kurals currently have a simple meaning
     * (reads live in-memory data).
     */
    public Map<String, Object> getProgress() {
        List<Kural> all = kuralRepository.getAllKurals();
        long done = all.stream().filter(k -> k.getSimpleMeaning() != null && !k.getSimpleMeaning().isBlank()).count();
        return Map.of("total", all.size(), "done", done, "remaining", all.size() - done);
    }

    // -------------------------------------------------------------------------

    @SuppressWarnings("unchecked")
    private String callGroqForSimpleMeaning(Kural kural) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);

            String systemMsg = "You are a plain-English explainer. Explain Thirukkural verses in simple, everyday language that a 14-year-old can understand. Be concise — maximum 25 words. No poetic language. No jargon.";

            String userMsg = String.format(
                    "Kural #%d\nTamil: %s %s\nLiteral translation: %s\nExplanation: %s\n\nGive a simple meaning in plain everyday English (max 25 words):",
                    kural.getId(),
                    kural.getLine1(), kural.getLine2(),
                    kural.getTranslationEnglish(),
                    kural.getExplanationEnglish());

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("model", model);
            requestBody.put("temperature", 0.3);
            requestBody.put("max_tokens", 60);
            requestBody.put("messages", List.of(
                    Map.of("role", "system", "content", systemMsg),
                    Map.of("role", "user", "content", userMsg)
            ));

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(baseUrl + "/chat/completions", entity, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                List<Map<String, Object>> choices = (List<Map<String, Object>>) response.getBody().get("choices");
                if (choices != null && !choices.isEmpty()) {
                    Map<String, Object> msg = (Map<String, Object>) choices.get(0).get("message");
                    if (msg != null && msg.containsKey("content")) {
                        return ((String) msg.get("content")).trim();
                    }
                }
            }
        } catch (Exception e) {
            log.error("Groq call failed for Kural #{}: {}", kural.getId(), e.getMessage());
        }
        return null;
    }

    /**
     * Resolves a writable path for thirukkural.json.
     * During development the file is in src/main/resources; at runtime it may be
     * inside a JAR. We try src/main/resources first (dev), then the working directory.
     */
    private Path resolveWritablePath() throws Exception {
        // Try the source tree path first (works when running from IDE or mvn spring-boot:run)
        Path devPath = Paths.get("src", "main", "resources", "thirukkural.json");
        if (Files.exists(devPath)) {
            return devPath;
        }
        // Fallback: write next to the running JAR / in the working directory
        Path fallback = Paths.get("thirukkural.json");
        log.warn("src/main/resources/thirukkural.json not found — writing to {}", fallback.toAbsolutePath());
        return fallback;
    }
}
