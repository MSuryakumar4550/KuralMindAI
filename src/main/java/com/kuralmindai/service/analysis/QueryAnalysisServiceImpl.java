package com.kuralmindai.service.analysis;

import com.kuralmindai.service.detector.ConversationStageDetectorService;
import com.kuralmindai.service.detector.EmotionDetectorService;
import com.kuralmindai.service.detector.IntentDetectorService;
import com.kuralmindai.service.detector.TopicDetectorService;
import com.kuralmindai.service.model.FollowUpDecision;
import com.kuralmindai.service.model.QueryAnalysis;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class QueryAnalysisServiceImpl implements QueryAnalysisService {

    private final IntentDetectorService intentDetector;

    private final EmotionDetectorService emotionDetector;

    private final TopicDetectorService topicDetector;

    private final ConversationStageDetectorService stageDetector;

    @Override
    public QueryAnalysis analyze(String query) {

        QueryAnalysis analysis = QueryAnalysis.builder().build();

        analysis.setNormalizedText(query);

        analysis.setIntent(intentDetector.detect(query));

        analysis.setEmotion(emotionDetector.detect(query));

        analysis.setTopic(topicDetector.detect(query));

        analysis.setConversationStage(
                stageDetector.detect(query)
        );

        // A new /wisdom request has no conversation context, so select a fresh Kural.
        analysis.setFollowUpDecision(FollowUpDecision.CHANGE_KURAL);
        analysis.setIntentConfidence(1.0);
        analysis.setEmotionConfidence(1.0);
        analysis.setTopicConfidence(1.0);
        analysis.setConfidence(1.0);

        return analysis;
    }

}
