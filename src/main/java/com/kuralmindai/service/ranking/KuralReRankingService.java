package com.kuralmindai.service.ranking;

import com.kuralmindai.service.model.QueryAnalysis;
import com.kuralmindai.service.retrieval.RetrievalResult;

import java.util.List;

public interface KuralReRankingService {

    ReRankingResult rerank(String userQuery, QueryAnalysis queryAnalysis, List<RetrievalResult> candidateKurals);

}
