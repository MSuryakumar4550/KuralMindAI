package com.kuralmindai.service.retrieval;

import com.kuralmindai.entity.Kural;
import com.kuralmindai.repository.KuralRepository;
import com.kuralmindai.service.KeywordKuralSearchService;
import com.kuralmindai.service.embedding.EmbeddingCache;
import com.kuralmindai.service.embedding.EmbeddingLoader;
import com.kuralmindai.service.embedding.LocalEmbeddingService;
import com.kuralmindai.service.model.QueryAnalysis;
import com.kuralmindai.service.retrieval.semantic.SemanticRetriever;
import com.kuralmindai.util.CosineSimilarityUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class HybridRetrieverImpl implements HybridRetriever {

    private final KeywordRetriever keywordRetriever;
    private final SemanticRetriever semanticRetriever;
    private final KeywordKuralSearchService keywordSearchService;
    private final LocalEmbeddingService embeddingService;
    private final EmbeddingLoader embeddingLoader;
    private final EmbeddingCache embeddingCache;
    private final KuralRepository repository;

    private static final Map<String, List<String>> TOPIC_KEYWORDS = Map.ofEntries(
            Map.entry("CAREER", List.of("career", "job", "work", "profession", "employment", "promotion", "manager", "leader", "office", "business", "project")),
            Map.entry("STUDY", List.of("study", "learn", "education", "college", "exam", "school", "book", "teacher")),
            Map.entry("FRIENDSHIP", List.of("friend", "friendship", "trust", "relationship", "companionship")),
            Map.entry("FAMILY", List.of("family", "parents", "mother", "father", "children", "home")),
            Map.entry("LOVE", List.of("love", "relationship", "heart", "beloved", "affection")),
            Map.entry("MONEY", List.of("money", "finance", "wealth", "income", "expense", "rich", "poor", "business")),
            Map.entry("SUCCESS", List.of("success", "achievement", "goal", "victory", "win")),
            Map.entry("FAILURE", List.of("failure", "loss", "mistake", "defeat", "fall")),
            Map.entry("MENTAL_HEALTH", List.of("anxiety", "stress", "depression", "mind", "mental", "worry", "emotion", "sadness")),
            Map.entry("ANGER", List.of("anger", "rage", "irritation", "hate", "resentment")),
            Map.entry("FEAR", List.of("fear", "afraid", "scared", "worry", "anxiety", "uncertainty")),
            Map.entry("SELF_DISCIPLINE", List.of("discipline", "habit", "control", "self-control", "willpower", "focus")),
            Map.entry("PURPOSE", List.of("purpose", "meaning", "goal", "direction", "mission")),
            Map.entry("LEADERSHIP", List.of("leader", "leadership", "manage", "boss", "team", "guide")),
            Map.entry("MORALITY", List.of("honesty", "truth", "integrity", "ethical", "morality", "virtue", "duty")),
            Map.entry("GRATITUDE", List.of("gratitude", "thank", "thanks", "appreciation", "blessing"))
    );

    @Override
    public Kural retrieve(String query) {
        List<RetrievalResult> candidates = retrieveCandidates(query, null, 1);
        if (candidates != null && !candidates.isEmpty()) {
            return candidates.get(0).getKural();
        }

        RetrievalResult semanticResult = semanticRetriever.retrieve(query);
        if (semanticResult != null && semanticResult.getScore() >= 0.75) {
            return semanticResult.getKural();
        }

        RetrievalResult keywordResult = keywordRetriever.retrieve(query);
        if (keywordResult != null && keywordResult.getKural() != null) {
            return keywordResult.getKural();
        }

        if (semanticResult != null && semanticResult.getKural() != null) {
            return semanticResult.getKural();
        }

        return null;
    }

    @Override
    public List<RetrievalResult> retrieveCandidates(String query, QueryAnalysis analysis, int topN) {
        if (topN <= 0) {
            topN = 5;
        }

        embeddingLoader.ensureEmbeddingsLoaded();

        float[] queryEmbedding = null;
        try {
            queryEmbedding = CosineSimilarityUtil.normalize(embeddingService.embed(query));
        } catch (Exception e) {
            System.err.println("Embedding failure in HybridRetrieverImpl: " + e.getMessage());
        }

        Map<Integer, Double> keywordScoresMap = new HashMap<>();
        try {
            List<Kural> keywordMatches = keywordSearchService.search(query);
            for (Kural k : keywordMatches) {
                double score = k.getMatchScore() != null ? k.getMatchScore() : 0.5;
                keywordScoresMap.put(k.getId(), Math.min(1.0, Math.max(0.0, score)));
            }
        } catch (Exception e) {
            System.err.println("Keyword search error in HybridRetrieverImpl: " + e.getMessage());
        }

        String topicStr = (analysis != null && analysis.getTopic() != null) ? analysis.getTopic().name() : "";
        String intentStr = (analysis != null && analysis.getIntent() != null) ? analysis.getIntent().name().toLowerCase() : "";

        long vectorSearchStartedAt = System.nanoTime();
        List<RetrievalResult> candidateResults = new ArrayList<>();

        for (Kural kural : repository.getAllKurals()) {
            double semanticScore = 0.0;
            if (queryEmbedding != null) {
                float[] kuralEmbedding = embeddingCache.get(kural.getId());
                if (kuralEmbedding != null) {
                    double similarity = CosineSimilarityUtil.cosineSimilarity(queryEmbedding, kuralEmbedding);
                    semanticScore = Math.max(0.0, Math.min(1.0, similarity));
                }
            }

            double keywordScore = keywordScoresMap.getOrDefault(kural.getId(), 0.0);
            double topicBoost = computeTopicBoost(kural, topicStr);
            double intentAlignment = 0.5;
            if (!intentStr.isEmpty() && intentStr.equals("seek_guidance")) {
                intentAlignment = 0.8;
            }

            double finalScore = (0.70 * semanticScore)
                    + (0.10 * keywordScore)
                    + (0.10 * topicBoost)
                    + (0.10 * intentAlignment);

            int chapterNumber = kural.getChapter() != null ? kural.getChapter().getId() : ((kural.getId() - 1) / 10) + 1;
            if (chapterNumber <= 10 && (analysis == null || analysis.getTopic() == null || !"SPIRITUALITY".equalsIgnoreCase(analysis.getTopic().name()))) {
                finalScore -= 0.15;
            }

            String reason = String.format("semantic=%.4f keyword=%.4f topicBoost=%.2f intent=%.2f", semanticScore, keywordScore, topicBoost, intentAlignment);
            candidateResults.add(new RetrievalResult(kural, finalScore, "HYBRID_WEIGHTED", reason));
        }

        candidateResults.sort((a, b) -> Double.compare(b.getScore(), a.getScore()));

        log.info("PERF | cosine similarity and vector ranking | vectorsCompared={} | durationMs={}",
                candidateResults.size(), (System.nanoTime() - vectorSearchStartedAt) / 1_000_000);

        return candidateResults.stream().limit(topN).collect(Collectors.toList());
    }

    private double computeTopicBoost(Kural kural, String topicStr) {
        if (topicStr == null || topicStr.isBlank()) {
            return 0.0;
        }

        List<String> topicKeywords = TOPIC_KEYWORDS.getOrDefault(topicStr.toUpperCase(), Collections.emptyList());
        if (topicKeywords.isEmpty()) {
            return 0.0;
        }

        String translation = kural.getTranslationEnglish() != null ? kural.getTranslationEnglish().toLowerCase() : "";
        String explanation = kural.getExplanationEnglish() != null ? kural.getExplanationEnglish().toLowerCase() : "";
        String tamil = kural.getLine1() != null ? kural.getLine1().toLowerCase() : "";
        tamil += " " + (kural.getLine2() != null ? kural.getLine2().toLowerCase() : "");
        String couplet = kural.getCouplet() != null ? kural.getCouplet().toLowerCase() : "";

        for (String keyword : topicKeywords) {
            if (translation.contains(keyword) || explanation.contains(keyword) || tamil.contains(keyword) || couplet.contains(keyword)) {
                return 1.0;
            }
        }

        return 0.0;
    }
}
