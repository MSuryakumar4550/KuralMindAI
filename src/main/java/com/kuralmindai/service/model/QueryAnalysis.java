package com.kuralmindai.service.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QueryAnalysis {

    private String normalizedText;

    private Emotion emotion;

    private double emotionConfidence;

    private Intent intent;

    private double intentConfidence;

    private Topic topic;

    private double topicConfidence;

    private ConversationStage conversationStage;

    private FollowUpDecision followUpDecision;

    private double confidence;

}