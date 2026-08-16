package com.kuralmindai.service.ranking;

import com.kuralmindai.service.retrieval.RetrievalResult;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RankingServiceImpl implements RankingService {

    private final KeywordRankingService keywordRankingService;

    private final ContextRankingService contextRankingService;

    private final ConfidenceService confidenceService;

    @Override
    public RetrievalResult rank(
            RetrievalResult keyword,
            RetrievalResult semantic) {

        if (keyword == null)
            return semantic;

        if (semantic == null)
            return keyword;

        double keywordScore = keywordRankingService.score(keyword);

        double semanticScore = semantic.getScore();

        double confidence = confidenceService.calculate(
                keywordScore,
                semanticScore);

        double contextScore = contextRankingService.score("");

        double keywordFinal = keywordScore * 0.45
                + confidence * 0.10
                + contextScore * 0.05;

        double semanticFinal = semanticScore * 0.40
                + confidence * 0.10
                + contextScore * 0.05;

        if (keywordFinal >= semanticFinal) {
            return keyword;
        }

        return semantic;
    }
}