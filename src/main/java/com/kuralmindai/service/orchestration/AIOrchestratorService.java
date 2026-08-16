package com.kuralmindai.service.orchestration;

import com.kuralmindai.dto.ChatResponse;
import com.kuralmindai.entity.Kural;
import com.kuralmindai.service.GroqService;
import com.kuralmindai.service.analysis.QueryAnalysisService;
import com.kuralmindai.service.evaluation.EvaluationResult;
import com.kuralmindai.service.evaluation.ResponseEvaluationService;
import com.kuralmindai.service.memory.WisdomMemoryService;
import com.kuralmindai.service.model.FollowUpDecision;
import com.kuralmindai.service.model.QueryAnalysis;
import com.kuralmindai.service.model.WisdomContext;
import com.kuralmindai.service.model.WisdomMemory;
import com.kuralmindai.service.prompt.PromptBuilderService;
import com.kuralmindai.service.ranking.KuralReRankingService;
import com.kuralmindai.service.ranking.ReRankingResult;
import com.kuralmindai.service.reasoning.WisdomReasoningService;
import com.kuralmindai.service.retrieval.HybridRetriever;
import com.kuralmindai.service.retrieval.RetrievalResult;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AIOrchestratorService {

    private final QueryAnalysisService queryAnalysisService;
    private final HybridRetriever hybridRetriever;
    private final KuralReRankingService reRankingService;
    private final WisdomReasoningService reasoningService;
    private final WisdomMemoryService memoryService;
    private final PromptBuilderService promptBuilder;
    private final GroqService groqService;
    private final ResponseEvaluationService evaluationService;
    private final ChatResponseBuilder responseBuilder;

    private final com.kuralmindai.repository.KuralRepository kuralRepository;

    @Value("${kuralmind.debug.retrieval:false}")
    private boolean debugRetrieval;

    public ChatResponse chat(String userMessage, String conversationHistory) {
        return chat(userMessage, conversationHistory, "English", null);
    }

    public ChatResponse chat(String userMessage, String conversationHistory, String language) {
        return chat(userMessage, conversationHistory, language, null);
    }

    public ChatResponse chat(String userMessage, String conversationHistory, String language, Integer kuralNumber) {
        groqService.startRequestTiming();

        // Translate query to English for optimal embedding & semantic retrieval if input is non-English
        String searchMessage = userMessage;
        if (language != null && !language.equalsIgnoreCase("English")) {
            searchMessage = groqService.translateToLanguage(userMessage, "English");
        }

        // Stage 1: Intent & Emotion Analysis
        QueryAnalysis analysis = queryAnalysisService.analyze(searchMessage);

        // Stage 2: Memory Build & Domain Shift Detection
        WisdomMemory memory = memoryService.buildWisdomMemory(conversationHistory, analysis);
        
        String previousTopic = memory.getCurrentTopic();
        String currentTopic = analysis.getTopic() != null ? analysis.getTopic().name() : null;

        if (previousTopic != null && currentTopic != null && !previousTopic.equalsIgnoreCase(currentTopic) && !"UNKNOWN".equalsIgnoreCase(currentTopic)) {
            log.info("Life domain shift detected: {} -> {}. Overriding FollowUpDecision to CHANGE_KURAL.", previousTopic, currentTopic);
            analysis.setFollowUpDecision(FollowUpDecision.CHANGE_KURAL);
        }

        FollowUpDecision decision = analysis.getFollowUpDecision();
        log.info("FollowUpDecision evaluated: {}", decision);

        // Stage 3: Candidate Retrieval
        List<RetrievalResult> candidates = hybridRetriever.retrieveCandidates(searchMessage, analysis, 10);

        // Stage 4: Selected Kural Assignment
        Kural selectedKural = null;

        // If explicit kuralNumber requested (e.g. language switch or pinned verse)
        if (kuralNumber != null) {
            selectedKural = kuralRepository.getByNumber(kuralNumber).orElse(null);
        }

        if (selectedKural == null && decision == FollowUpDecision.KEEP_CURRENT && memory.getPreviousKurals() != null && !memory.getPreviousKurals().isEmpty()) {
            Kural previousKural = memory.getPreviousKurals().get(memory.getPreviousKurals().size() - 1);
            if (previousKural != null) {
                selectedKural = previousKural;
                log.info("Preserving current Kural #{} for KEEP_CURRENT follow-up.", selectedKural.getId());
            }
        }

        if (selectedKural == null && !candidates.isEmpty()) {
            selectedKural = candidates.get(0).getKural();
        }

        // Ultimate safe fallback — never let selectedKural be null
        if (selectedKural == null) {
            selectedKural = kuralRepository.getByNumber(1).orElse(null);
        }

        List<Integer> alternatives = new ArrayList<>();
        if (selectedKural != null) {
            for (RetrievalResult candidate : candidates) {
                Kural candidateKural = candidate.getKural();
                if (candidateKural != null && !candidateKural.getId().equals(selectedKural.getId())) {
                    alternatives.add(candidateKural.getId());
                }
            }
        }

        // Stage 5: Wisdom Context Initialization
        WisdomContext context = WisdomContext.builder()
                .userQuery(userMessage)
                .queryAnalysis(analysis)
                .candidateKurals(candidates)
                .selectedKural(selectedKural)
                .alternativeKurals(alternatives)
                .memory(memory)
                .language(language)
                .build();

        // Stage 6: Wisdom Reasoning Service
        reasoningService.processReasoning(context);

        // Stage 7: Prompt Building
        String prompt = promptBuilder.buildPrompt(context);

        // Stage 8: Generate Response in English via Groq LLM
        String aiResponse = groqService.generateFromPrompt(prompt);

        String dynamicSimpleMeaning = groqService.getLastSimpleMeaning();
        if (selectedKural != null && dynamicSimpleMeaning != null && !dynamicSimpleMeaning.isBlank()) {
            if (selectedKural.getSimpleMeaning() == null || selectedKural.getSimpleMeaning().isBlank()) {
                selectedKural.setSimpleMeaning(dynamicSimpleMeaning);
            }
        }

        // Stage 9: Translate to target language if not English
        if (language != null && !language.isBlank()
                && !language.equalsIgnoreCase("English")
                && !language.equalsIgnoreCase("Tanglish")
                && !language.equalsIgnoreCase("Hinglish")) {
            aiResponse = groqService.translateToLanguage(aiResponse, language);
        }

        memoryService.updateMemory(memory, selectedKural, aiResponse, analysis);

        if (debugRetrieval) {
            logRetrievalDebug(userMessage, analysis, candidates, selectedKural, null, null);
        }

        ChatResponse response = responseBuilder.buildResponse(selectedKural, aiResponse, dynamicSimpleMeaning);
        groqService.finishRequestTiming();
        return response;
    }

    public ChatResponse getWisdom(String userQuery, String lang) {
        return getWisdom(userQuery, lang, null);
    }

    @org.springframework.cache.annotation.Cacheable(
        value = "wisdomCache",
        key = "#userQuery != null ? #userQuery.trim().toLowerCase() + '_' + #lang + '_' + (#kuralNumber != null ? #kuralNumber : 0) : 'default'"
    )
    public ChatResponse getWisdom(String userQuery, String lang, Integer kuralNumber) {
        return chat(userQuery, "", lang, kuralNumber);
    }


    public Map<String, Object> chatFollowUp(String userMessage, Integer kuralNumber, String lang, List<Map<String, String>> history) {
        return groqService.generateFollowUp(userMessage, kuralNumber, lang, history);
    }

    private void logRetrievalDebug(String query, QueryAnalysis analysis, List<RetrievalResult> candidates, Kural selected, ReRankingResult reRank, EvaluationResult eval) {
        log.info("========== KURALMIND RETRIEVAL DEBUG LOG ==========");
        log.info("User Query: {}", query);
        if (analysis != null) {
            log.info("Detected Intent: {} (conf: {}) | Emotion: {} (conf: {}) | Topic: {} (conf: {}) | FollowUpDecision: {}",
                    analysis.getIntent(), analysis.getIntentConfidence(),
                    analysis.getEmotion(), analysis.getEmotionConfidence(),
                    analysis.getTopic(), analysis.getTopicConfidence(),
                    analysis.getFollowUpDecision());
        }
        log.info("Candidate Kurals (Top {}):", candidates.size());
        for (RetrievalResult res : candidates) {
            Kural k = res.getKural();
            if (k != null) {
                String chapterLabel = k.getChapter() != null ? k.getChapter().getNameEnglish() : "Chapter " + ((k.getId() - 1) / 10 + 1);
                log.info("  -> Kural #{} | Score = {} | Source = {} | Chapter = {} | Reason = {}",
                        k.getId(), res.getScore(), res.getSource(), chapterLabel, res.getReason());
            }
        }
        if (selected != null) {
            log.info("Selected Kural: #{}", selected.getId());
        }
        if (reRank != null) {
            log.info("Re-ranking Reason: {} | Confidence: {}", reRank.getReasoning(), reRank.getConfidenceScore());
        }
        if (eval != null) {
            log.info("Response Quality Score: {} | Passed: {}", eval.getOverallScore(), eval.isPassed());
        }
        log.info("====================================================");
    }
}
