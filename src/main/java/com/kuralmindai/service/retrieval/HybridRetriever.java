package com.kuralmindai.service.retrieval;

import com.kuralmindai.entity.Kural;
import com.kuralmindai.service.model.QueryAnalysis;

import java.util.List;

public interface HybridRetriever {

    Kural retrieve(String query);

    List<RetrievalResult> retrieveCandidates(String query, QueryAnalysis analysis, int topN);

}