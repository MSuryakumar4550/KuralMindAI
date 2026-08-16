package com.kuralmindai.service.prompt;

import com.kuralmindai.entity.Kural;
import com.kuralmindai.service.model.QueryAnalysis;
import com.kuralmindai.service.model.WisdomContext;
import org.springframework.stereotype.Service;

@Service
public class PromptBuilderService {

    public String buildPrompt(WisdomContext context) {
        if (context == null) return "";

        Kural kural = context.getSelectedKural();
        QueryAnalysis analysis = context.getQueryAnalysis();
        String userMessage = context.getUserQuery();
        String reasoning = context.getWisdomReasoning();

        // NOTE: Language translation is handled AFTER this prompt by AIOrchestratorService
        // calling GroqService.translateToLanguage(). This prompt always generates English,
        // which produces consistently accurate reasoning before a focused translate step.

        StringBuilder prompt = new StringBuilder();

        prompt.append("""
                You are KuralMind AI.
                You are an AI mentor inspired by the wisdom of Thirukkural.
                Your purpose is to guide people with calmness, wisdom, and practical advice.
                Never sound robotic. Never sound like a textbook. Never simply repeat the Kural. Never preach. Never judge.
                Respond naturally like an experienced mentor. Always write in English.
                ------------------------------------
                """);

        if (analysis != null) {
            prompt.append("Intent: ").append(analysis.getIntent()).append("\n");
            prompt.append("Emotion: ").append(analysis.getEmotion()).append("\n");
            prompt.append("Topic: ").append(analysis.getTopic()).append("\n");
        }

        if (context.getGuidanceStyle() != null) {
            prompt.append("Active Guidance Style: ").append(context.getGuidanceStyle()).append("\n");
        }

        prompt.append("\n");

        if (kural != null) {
            prompt.append("Selected Kural (Number ").append(kural.getId()).append(")\n");
            prompt.append("Tamil: ").append(kural.getLine1()).append(" ").append(kural.getLine2()).append("\n");
            prompt.append("Translation: ").append(kural.getTranslationEnglish()).append("\n");
            prompt.append("Explanation: ").append(kural.getExplanationEnglish()).append("\n\n");
        }

        if (reasoning != null && !reasoning.trim().isEmpty()) {
            prompt.append("------------------------------------\n");
            prompt.append(reasoning).append("\n\n");
        }

        prompt.append("""
                ------------------------------------
                RESPONSE RULES
                • Understand the user's real concern and respond using the active guidance style.
                • Use the selected Kural as inspiration, not as a script.
                • Never force every sentence to mention the Kural.
                • Give actionable, practical advice.
                • Maximum 200 words. Do not repeat the same idea or phrase.
                ------------------------------------
                OUTPUT FORMAT (CRITICAL): Return ONLY a raw JSON object — no markdown, no backticks:
                {"response": "<your full mentor response in English>", "simpleMeaning": "<the Kural meaning in plain everyday English, max 20 words, like you are explaining it to a 15 year old>"}
                ------------------------------------
                Current User Message:
                """);

        prompt.append(userMessage);

        return prompt.toString();
    }

    public String buildPrompt(
            String userMessage,
            Kural kural,
            QueryAnalysis analysis,
            String conversationHistory) {

        WisdomContext context = WisdomContext.builder()
                .userQuery(userMessage)
                .selectedKural(kural)
                .queryAnalysis(analysis)
                .wisdomReasoning(conversationHistory)
                .build();

        return buildPrompt(context);
    }
}
