package com.kuralmindai.service.reasoning;

import com.kuralmindai.entity.Kural;
import com.kuralmindai.service.model.GuidanceStyle;
import com.kuralmindai.service.model.Intent;
import com.kuralmindai.service.model.QueryAnalysis;
import com.kuralmindai.service.model.WisdomContext;
import com.kuralmindai.service.model.WisdomMemory;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class WisdomReasoningServiceImpl implements WisdomReasoningService {

    @Override
    public void processReasoning(WisdomContext context) {
        if (context == null) return;

        Kural selectedKural = context.getSelectedKural();
        QueryAnalysis analysis = context.getQueryAnalysis();
        WisdomMemory memory = context.getMemory();
        String userQuery = context.getUserQuery();

        GuidanceStyle style = determineGuidanceStyle(analysis);
        context.setGuidanceStyle(style);

        if (selectedKural == null) {
            context.setWisdomReasoning("No Kural selected. Provide general wisdom grounded in Thirukkural principles with " + style + " style.");
            return;
        }

        String intentStr = analysis != null && analysis.getIntent() != null ? analysis.getIntent().name() : "SEEK_GUIDANCE";
        String emotionStr = analysis != null && analysis.getEmotion() != null ? analysis.getEmotion().name() : "NEUTRAL";
        String topicStr = analysis != null && analysis.getTopic() != null ? analysis.getTopic().name() : "UNKNOWN";

        StringBuilder reasoning = new StringBuilder();
        reasoning.append("Human Dilemma Analysis:\n");
        reasoning.append("1. Decision Facing: Choice / Guidance on ").append(intentStr).append(" in domain ").append(topicStr).append("\n");
        reasoning.append("2. Emotion Present: ").append(emotionStr).append("\n");
        reasoning.append("3. Life Situation Involved: \"").append(userQuery).append("\"\n");
        reasoning.append("4. Ethical Principle Needed: Timeless wisdom from Thirukkural addressing the core human conflict rather than surface vocabulary.\n\n");

        reasoning.append("Wisdom Connection:\n");
        reasoning.append("- Selected Kural Number: ").append(selectedKural.getId()).append("\n");
        reasoning.append("- Core Translation: \"").append(selectedKural.getTranslationEnglish()).append("\"\n");
        reasoning.append("- Active Guidance Style: ").append(style).append("\n");

        if (memory != null) {
            if (memory.getAdviceAlreadyGiven() != null && !memory.getAdviceAlreadyGiven().isEmpty()) {
                reasoning.append("- Advice Already Given: ").append(String.join("; ", memory.getAdviceAlreadyGiven())).append("\n");
            }
            if (memory.getCurrentTopic() != null) {
                reasoning.append("- Active Topic: ").append(memory.getCurrentTopic()).append("\n");
            }
        }

        reasoning.append("- Guidance Direction: Connect the core principle of Kural ").append(selectedKural.getId())
                .append(" directly to the user's specific decision and emotional dilemma, avoiding generic responses or surface word associations.");

        context.setWisdomReasoning(reasoning.toString());
    }

    private GuidanceStyle determineGuidanceStyle(QueryAnalysis analysis) {
        if (analysis == null || analysis.getIntent() == null) {
            return GuidanceStyle.PRACTICAL;
        }

        Intent intent = analysis.getIntent();
        switch (intent) {
            case SEEK_ACTION:
            case SEEK_GUIDANCE:
            case FOLLOW_UP:
                return GuidanceStyle.PRACTICAL;

            case SEEK_COMFORT:
                return GuidanceStyle.EMOTIONAL_SUPPORT;

            case SEEK_REFLECTION:
            case SEEK_EXPLANATION:
                return GuidanceStyle.REFLECTIVE;

            case SEEK_DECISION:
                return GuidanceStyle.ETHICAL_ANALYSIS;

            case GREETING:
            case GRATITUDE:
            case UNKNOWN:
            default:
                return GuidanceStyle.MOTIVATIONAL;
        }
    }
}
