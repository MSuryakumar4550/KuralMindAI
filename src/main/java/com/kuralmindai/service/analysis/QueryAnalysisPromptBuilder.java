package com.kuralmindai.service.analysis;

import org.springframework.stereotype.Service;

@Service
public class QueryAnalysisPromptBuilder {

  public String build(String query) {

    return """
        You are an expert AI Query Analysis Engine.

        Analyze the user's message carefully. Look beyond surface word matches to understand the underlying human conflict, emotional state, life situation, and decision being made.
        IMPORTANT: A career/work dilemma is NOT automatically a study/education topic unless learning is explicitly the core issue.

        Return ONLY valid JSON.

        Do NOT include markdown.
        Do NOT include explanations.
        Do NOT wrap the JSON inside ```.

        JSON Schema:

        {
          "intent": "...",
          "intentConfidence": 0.86,
          "emotion": "...",
          "emotionConfidence": 0.91,
          "topic": "...",
          "topicConfidence": 0.88,
          "conversationStage": "...",
          "followUpDecision": "CHANGE_KURAL",
          "confidence": 0.95
        }

        -------------------------
        VALID ENUM VALUES
        -------------------------

        Intent (Choose EXACTLY one)

        SEEK_GUIDANCE
        SEEK_EXPLANATION
        SEEK_COMFORT
        SEEK_DECISION
        SEEK_REFLECTION
        SEEK_ACTION
        FOLLOW_UP
        GREETING
        GRATITUDE
        UNKNOWN

        -------------------------

        Emotion (Choose EXACTLY one)

        CONFUSED
        SAD
        ANGRY
        FEAR
        ANXIOUS
        GUILTY
        LONELY
        HOPEFUL
        HAPPY
        CURIOUS
        NEUTRAL

        -------------------------

        Topic (Choose EXACTLY one - Distinguish CAREER/WORK from STUDY/EDUCATION)

        CAREER
        STUDY
        FRIENDSHIP
        FAMILY
        LOVE
        MONEY
        SUCCESS
        FAILURE
        MENTAL_HEALTH
        ANGER
        FEAR
        SELF_DISCIPLINE
        PURPOSE
        LEADERSHIP
        MORALITY
        GRATITUDE
        UNKNOWN

        -------------------------

        ConversationStage (Choose EXACTLY one)

        INITIAL
        FOLLOW_UP
        CLARIFICATION
        ACTION
        DOUBT
        REFLECTION
        GRATITUDE
        CLOSING

        -------------------------

        FollowUpDecision Rules (Choose EXACTLY one)

        - KEEP_CURRENT: Choose ONLY when the user is continuing to explore or clarify the SAME life situation and topic.
        - CHANGE_KURAL: MUST choose whenever the user introduces a new or completely different life domain (e.g. Friendship -> Career, Career -> Relationship/Family, Failure -> Family conflict).
        - OPTIONAL_RETRIEVAL: Choose when the topic slightly overlaps or a broader perspective could be helpful.

        -------------------------

        Confidence Fields

        Return decimal values between 0.0 and 1.0.

        -------------------------

        User Message:

        """
        + query;
  }
}