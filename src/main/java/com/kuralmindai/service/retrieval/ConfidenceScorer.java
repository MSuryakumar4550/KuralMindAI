package com.kuralmindai.service.retrieval;

import org.springframework.stereotype.Service;

@Service
public class ConfidenceScorer {

    /**
     * Combines keyword and semantic scores into a single confidence score.
     *
     * Phase 2:
     * Semantic search is not available yet,
     * so only keyword score contributes.
     *
     * Phase 3:
     * We'll combine both using weighted scoring.
     */
    public double score(double keywordScore, double semanticScore) {

        return (keywordScore * 0.7) + (semanticScore * 0.3);

    }

    public boolean isStrongMatch(double score) {

        return score >= 0.75;

    }

    public boolean isModerateMatch(double score) {

        return score >= 0.45 && score < 0.75;

    }

    public boolean isWeakMatch(double score) {

        return score < 0.45;

    }

}