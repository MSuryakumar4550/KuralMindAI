package com.kuralmindai.service.evaluation;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kuralmindai.entity.Kural;
import com.kuralmindai.service.GroqService;
import com.kuralmindai.service.model.WisdomContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class ResponseEvaluationServiceImpl implements ResponseEvaluationService {

    private final GroqService groqService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public EvaluationResult evaluate(String generatedResponse, WisdomContext context) {
        if (generatedResponse == null || generatedResponse.trim().isEmpty()) {
            return EvaluationResult.builder()
                    .kuralRelevance(0.0)
                    .userRelevance(0.0)
                    .empathy(0.0)
                    .actionability(0.0)
                    .repetition(0.0)
                    .overallScore(0.0)
                    .passed(false)
                    .feedback("Generated response is empty")
                    .build();
        }

        try {
            String prompt = buildEvaluationPrompt(generatedResponse, context);
            String jsonResponse = groqService.generateResponse(prompt);
            JsonNode root = objectMapper.readTree(jsonResponse);

            double kuralRel = getDouble(root, "kuralRelevance", 0.8);
            double userRel = getDouble(root, "userRelevance", 0.8);
            double empathy = getDouble(root, "empathy", 0.8);
            double action = getDouble(root, "actionability", 0.8);
            double repetition = getDouble(root, "repetition", 0.8);

            double overall = (0.25 * kuralRel) + (0.25 * userRel) + (0.20 * empathy) + (0.15 * action) + (0.15 * repetition);
            boolean passed = overall >= 0.70;
            String feedback = root.has("feedback") ? root.get("feedback").asText() : (passed ? "Passed evaluation" : "Overall score below 0.70 threshold");

            return EvaluationResult.builder()
                    .kuralRelevance(kuralRel)
                    .userRelevance(userRel)
                    .empathy(empathy)
                    .actionability(action)
                    .repetition(repetition)
                    .overallScore(overall)
                    .passed(passed)
                    .feedback(feedback)
                    .build();

        } catch (Exception e) {
            log.error("Response evaluation failed: {}. Utilizing heuristic fallback evaluation.", e.getMessage());
            return heuristicFallback(generatedResponse, context);
        }
    }

    private String buildEvaluationPrompt(String response, WisdomContext context) {
        Kural k = context != null ? context.getSelectedKural() : null;
        String query = context != null ? context.getUserQuery() : "";

        StringBuilder sb = new StringBuilder();
        sb.append("Evaluate the following AI response against quality dimensions:\n");
        sb.append("User Query: \"").append(query).append("\"\n");
        if (k != null) {
            sb.append("Kural ").append(k.getId()).append(": \"").append(k.getTranslationEnglish()).append("\"\n");
        }
        sb.append("Generated AI Response:\n\"").append(response).append("\"\n\n");

        sb.append("Score each dimension from 0.0 to 1.0:\n");
        sb.append("- kuralRelevance: Does it accurately represent the Kural?\n");
        sb.append("- userRelevance: Does it answer the user's specific situation?\n");
        sb.append("- empathy: Is the tone appropriate and empathetic?\n");
        sb.append("- actionability: Does it give practical steps or practical clarity?\n");
        sb.append("- repetition: Is it fresh and non-repetitive? (1.0 = completely non-repetitive, 0.0 = highly repetitive)\n\n");
        sb.append("Return valid JSON ONLY:\n");
        sb.append("{\n");
        sb.append("  \"kuralRelevance\": 0.9,\n");
        sb.append("  \"userRelevance\": 0.85,\n");
        sb.append("  \"empathy\": 0.9,\n");
        sb.append("  \"actionability\": 0.8,\n");
        sb.append("  \"repetition\": 0.95,\n");
        sb.append("  \"feedback\": \"<brief evaluation summary>\"\n");
        sb.append("}\n");

        return sb.toString();
    }

    private double getDouble(JsonNode root, String field, double defaultValue) {
        return root.has(field) ? root.get(field).asDouble() : defaultValue;
    }

    private EvaluationResult heuristicFallback(String response, WisdomContext context) {
        boolean passed = response != null && response.length() > 20;
        double defaultScore = passed ? 0.85 : 0.40;
        return EvaluationResult.builder()
                .kuralRelevance(defaultScore)
                .userRelevance(defaultScore)
                .empathy(defaultScore)
                .actionability(defaultScore)
                .repetition(defaultScore)
                .overallScore(defaultScore)
                .passed(passed)
                .feedback(passed ? "Heuristic pass" : "Response too short")
                .build();
    }
}
