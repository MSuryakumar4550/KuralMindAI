package com.kuralmindai.service.embedding;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

/** Calls the free local Python model for one user-query embedding. */
@Service
@Slf4j
public class LocalEmbeddingService {

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${app.embedding-service.base-url:http://localhost:8001}")
    private String baseUrl;

    public float[] embed(String text) {
        long embeddingStartedAt = System.nanoTime();
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, String>> request = new HttpEntity<>(Map.of("text", text), headers);

            ResponseEntity<Map> response = restTemplate.postForEntity(baseUrl + "/embed", request, Map.class);
            Object rawEmbedding = response.getBody() == null ? null : response.getBody().get("embedding");
            if (!(rawEmbedding instanceof List<?> values) || values.isEmpty()) {
                throw new IllegalStateException("The local embedding service returned no vector.");
            }

            float[] vector = new float[values.size()];
            for (int i = 0; i < values.size(); i++) {
                if (!(values.get(i) instanceof Number number)) {
                    throw new IllegalStateException("The local embedding service returned an invalid vector value.");
                }
                vector[i] = number.floatValue();
            }
            log.info("PERF | query embedding | dimension={} | durationMs={}", vector.length,
                    (System.nanoTime() - embeddingStartedAt) / 1_000_000);
            return vector;
        } catch (Exception exception) {
            throw new IllegalStateException(
                    "Local embedding service is unavailable at " + baseUrl
                            + ". Start it with: uvicorn app:app --host 0.0.0.0 --port 8001",
                    exception);
        }
    }
}
