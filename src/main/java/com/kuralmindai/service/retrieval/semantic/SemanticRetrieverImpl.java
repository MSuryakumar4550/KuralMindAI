package com.kuralmindai.service.retrieval.semantic;

import com.kuralmindai.entity.Kural;
import com.kuralmindai.repository.KuralRepository;
import com.kuralmindai.service.embedding.EmbeddingCache;
import com.kuralmindai.service.embedding.EmbeddingLoader;
import com.kuralmindai.service.embedding.LocalEmbeddingService;
import com.kuralmindai.service.retrieval.RetrievalResult;
import com.kuralmindai.util.CosineSimilarityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class SemanticRetrieverImpl implements SemanticRetriever {

    private final LocalEmbeddingService embeddingService;
    private final EmbeddingCache embeddingCache;
    private final KuralRepository repository;
    private final EmbeddingLoader embeddingLoader;

    @Override
    public RetrievalResult retrieve(String query) {
        embeddingLoader.ensureEmbeddingsLoaded();

        float[] queryEmbedding = CosineSimilarityUtil.normalize(embeddingService.embed(query));

        double bestScore = -1;
        Kural bestKural = null;

        for (Kural kural : repository.getAllKurals()) {
            float[] kuralEmbedding = embeddingCache.get(kural.getId());
            if (kuralEmbedding == null) {
                continue;
            }

            double similarity = CosineSimilarityUtil.cosineSimilarity(queryEmbedding, kuralEmbedding);
            if (similarity > bestScore) {
                bestScore = similarity;
                bestKural = kural;
            }
        }

        if (bestKural == null) {
            return null;
        }

        return new RetrievalResult(bestKural, bestScore, "SEMANTIC", String.format("Best semantic match with similarity %.4f", bestScore));
    }
}