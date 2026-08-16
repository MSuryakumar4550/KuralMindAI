package com.kuralmindai.service.ranking;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kuralmindai.entity.Kural;
import com.kuralmindai.service.GroqService;
import com.kuralmindai.service.model.QueryAnalysis;
import com.kuralmindai.service.retrieval.RetrievalResult;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class KuralReRankingServiceImpl implements KuralReRankingService {

    private final GroqService groqService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public ReRankingResult rerank(String userQuery, QueryAnalysis queryAnalysis, List<RetrievalResult> candidateKurals) {
        if (candidateKurals == null || candidateKurals.isEmpty()) {
            return ReRankingResult.builder()
                    .selectedKuralId(null)
                    .confidenceScore(0.0)
                    .reasoning("No candidate Kurals provided")
                    .alternativeKuralIds(new ArrayList<>())
                    .rejectedReasons(new HashMap<>())
                    .build();
        }

        if (candidateKurals.size() == 1) {
            Kural single = candidateKurals.get(0).getKural();
            return ReRankingResult.builder()
                    .selectedKuralId(single != null ? single.getId() : null)
                    .confidenceScore(candidateKurals.get(0).getScore())
                    .reasoning("Single candidate available")
                    .alternativeKuralIds(new ArrayList<>())
                    .rejectedReasons(new HashMap<>())
                    .build();
        }

        try {
            String prompt = buildPrompt(userQuery, queryAnalysis, candidateKurals);
            String jsonResponse = groqService.generateResponse(prompt);
            JsonNode root = objectMapper.readTree(jsonResponse);

            if (root.has("selectedKuralId") && root.has("confidenceScore")) {
                int selectedId = root.get("selectedKuralId").asInt();
                double confidence = root.get("confidenceScore").asDouble();
                String reasoning = root.has("reasoning") ? root.get("reasoning").asText() : (root.has("reason") ? root.get("reason").asText() : "");

                List<Integer> alternatives = new ArrayList<>();
                if (root.has("alternativeKuralIds") && root.get("alternativeKuralIds").isArray()) {
                    for (JsonNode node : root.get("alternativeKuralIds")) {
                        alternatives.add(node.asInt());
                    }
                } else if (root.has("alternativeKurals") && root.get("alternativeKurals").isArray()) {
                    for (JsonNode node : root.get("alternativeKurals")) {
                        alternatives.add(node.asInt());
                    }
                }

                Map<Integer, String> rejectedReasons = new HashMap<>();
                if (root.has("rejectedReasons") && root.get("rejectedReasons").isObject()) {
                    root.get("rejectedReasons").fields().forEachRemaining(entry -> {
                        try {
                            rejectedReasons.put(Integer.parseInt(entry.getKey()), entry.getValue().asText());
                        } catch (Exception ignored) {}
                    });
                }

                Set<Integer> validCandidateIds = candidateKurals.stream()
                        .map(c -> c.getKural() != null ? c.getKural().getId() : null)
                        .filter(id -> id != null)
                        .collect(Collectors.toSet());

                // Validation layer checks
                if (validCandidateIds.contains(selectedId) && confidence >= 0.0 && confidence <= 1.0 && reasoning != null && !reasoning.trim().isEmpty()) {
                    return ReRankingResult.builder()
                            .selectedKuralId(selectedId)
                            .confidenceScore(confidence)
                            .reasoning(reasoning)
                            .alternativeKuralIds(alternatives)
                            .rejectedReasons(rejectedReasons)
                            .build();
                } else {
                    log.warn("Validation failed for LLM re-ranking output. Selected ID: {}, Confidence: {}. Falling back to mathematical top candidate.", selectedId, confidence);
                }
            }
        } catch (Exception e) {
            log.error("Failed to parse or validate LLM re-ranking response. Error: {}", e.getMessage());
        }

        return createFallbackResult(candidateKurals);
    }

    private String buildPrompt(String userQuery, QueryAnalysis queryAnalysis, List<RetrievalResult> candidateKurals) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are an expert Thirukkural Re-ranking Engine.\n");
        sb.append("User Query: \"").append(userQuery).append("\"\n");
        if (queryAnalysis != null) {
            sb.append("Intent: ").append(queryAnalysis.getIntent()).append(" (Confidence: ").append(queryAnalysis.getIntentConfidence()).append(")\n");
            sb.append("Emotion: ").append(queryAnalysis.getEmotion()).append(" (Confidence: ").append(queryAnalysis.getEmotionConfidence()).append(")\n");
            sb.append("Topic: ").append(queryAnalysis.getTopic()).append(" (Confidence: ").append(queryAnalysis.getTopicConfidence()).append(")\n");
        }
        sb.append("\nCandidate Kurals:\n");
        for (RetrievalResult res : candidateKurals) {
            Kural k = res.getKural();
            if (k != null) {
                sb.append("ID: ").append(k.getId())
                        .append(" | Translation: \"").append(k.getTranslationEnglish())
                        .append("\" | Explanation: \"").append(k.getExplanationEnglish())
                        .append("\" | Score: ").append(String.format("%.2f", res.getScore())).append("\n");
            }
        }
        sb.append("\n---------------------------------------------------\n");
        sb.append("CRITICAL KURAL SELECTION PRINCIPLES:\n");
        sb.append("1. Do NOT select a Kural merely because individual words (e.g. 'study', 'work', 'learn') literally match.\n");
        sb.append("2. Understand the human conflict behind the query.\n");
        sb.append("3. A career question is NOT automatically an education question. Do not assign generic education/learning Kurals to career dilemmas unless education is explicitly the core issue.\n");
        sb.append("4. PRIORITIZE:\n");
        sb.append("   - Life situation\n");
        sb.append("   - Emotional conflict\n");
        sb.append("   - Decision being made\n");
        sb.append("---------------------------------------------------\n\n");
        sb.append("Evaluate all candidate Kurals and select the ONE Kural that best directly addresses the user's real-life conflict and decision.\n");
        sb.append("Return valid JSON ONLY with this exact format:\n");
        sb.append("{\n");
        sb.append("  \"selectedKuralId\": <int>,\n");
        sb.append("  \"confidenceScore\": <float between 0.0 and 1.0>,\n");
        sb.append("  \"reasoning\": \"<detailed explanation for selection focusing on human conflict and decision>\",\n");
        sb.append("  \"alternativeKuralIds\": [<int id 1>, <int id 2>],\n");
        sb.append("  \"rejectedReasons\": {\"<id>\": \"<why rejected>\"}\n");
        sb.append("}\n");

        return sb.toString();
    }

    private ReRankingResult createFallbackResult(List<RetrievalResult> candidateKurals) {
        Kural topKural = candidateKurals.get(0).getKural();
        Integer selectedId = topKural != null ? topKural.getId() : null;
        double score = Math.max(0.0, Math.min(1.0, candidateKurals.get(0).getScore()));

        List<Integer> alts = candidateKurals.stream()
                .skip(1)
                .map(c -> c.getKural() != null ? c.getKural().getId() : null)
                .filter(id -> id != null)
                .collect(Collectors.toList());

        return ReRankingResult.builder()
                .selectedKuralId(selectedId)
                .confidenceScore(score)
                .reasoning("Fallback: Selected highest-scoring candidate from hybrid retrieval")
                .alternativeKuralIds(alts)
                .rejectedReasons(new HashMap<>())
                .build();
    }
}
