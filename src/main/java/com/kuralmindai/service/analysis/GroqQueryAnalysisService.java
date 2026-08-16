package com.kuralmindai.service.analysis;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kuralmindai.service.GroqService;
import com.kuralmindai.service.model.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@org.springframework.context.annotation.Primary
@RequiredArgsConstructor
public class GroqQueryAnalysisService implements QueryAnalysisService {

    private final QueryAnalysisPromptBuilder promptBuilder;

    private final GroqService groqService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public QueryAnalysis analyze(String query) {

        try {
            String prompt = promptBuilder.build(query);
            String jsonResponse = groqService.analyzeQuery(prompt);
            JsonNode root = objectMapper.readTree(jsonResponse);

            QueryAnalysis analysis = new QueryAnalysis();
            analysis.setNormalizedText(query);

            analysis.setIntent(parseEnum(root, "intent", Intent.class, Intent.UNKNOWN));
            analysis.setIntentConfidence(root.has("intentConfidence") ? root.get("intentConfidence").asDouble() : 0.85);

            analysis.setEmotion(parseEnum(root, "emotion", Emotion.class, Emotion.NEUTRAL));
            analysis.setEmotionConfidence(root.has("emotionConfidence") ? root.get("emotionConfidence").asDouble() : 0.85);

            analysis.setTopic(parseEnum(root, "topic", Topic.class, Topic.UNKNOWN));
            analysis.setTopicConfidence(root.has("topicConfidence") ? root.get("topicConfidence").asDouble() : 0.85);

            analysis.setConversationStage(parseEnum(root, "conversationStage", ConversationStage.class, ConversationStage.INITIAL));
            analysis.setFollowUpDecision(parseEnum(root, "followUpDecision", FollowUpDecision.class, FollowUpDecision.CHANGE_KURAL));

            analysis.setConfidence(root.has("confidence") ? root.get("confidence").asDouble() : 0.85);

            return analysis;
        } catch (com.fasterxml.jackson.core.JacksonException e) {
            System.err.println("JSON parsing error in GroqQueryAnalysisService for query: " + query + ". Error: " + e.getMessage());
            return createFallbackAnalysis(query);
        } catch (IllegalArgumentException e) {
            System.err.println("Enum conversion error in GroqQueryAnalysisService for query: " + query + ". Error: " + e.getMessage());
            return createFallbackAnalysis(query);
        } catch (Exception e) {
            System.err.println("Unexpected error in GroqQueryAnalysisService for query: " + query + ". Error: " + e.getMessage());
            return createFallbackAnalysis(query);
        }
    }

    private <T extends Enum<T>> T parseEnum(JsonNode root, String fieldName, Class<T> enumClass, T defaultValue) {
        if (root.has(fieldName)) {
            try {
                return Enum.valueOf(enumClass, root.get(fieldName).asText().toUpperCase());
            } catch (IllegalArgumentException e) {
                System.err.println("Invalid enum value for field " + fieldName + ": " + root.get(fieldName).asText() + ". Using default: " + defaultValue);
                return defaultValue;
            }
        }
        return defaultValue;
    }

    private QueryAnalysis createFallbackAnalysis(String query) {
        QueryAnalysis analysis = new QueryAnalysis();
        analysis.setNormalizedText(query);
        analysis.setIntent(Intent.UNKNOWN);
        analysis.setIntentConfidence(0.5);
        analysis.setEmotion(Emotion.NEUTRAL);
        analysis.setEmotionConfidence(0.5);
        analysis.setTopic(Topic.UNKNOWN);
        analysis.setTopicConfidence(0.5);
        analysis.setConversationStage(ConversationStage.INITIAL);
        analysis.setFollowUpDecision(FollowUpDecision.CHANGE_KURAL);
        analysis.setConfidence(0.5);
        return analysis;
    }
}