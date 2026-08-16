package com.kuralmindai.service.ranking;

import com.kuralmindai.service.retrieval.RetrievalResult;
import org.springframework.stereotype.Service;

@Service
public class KeywordRankingService {

    public double score(RetrievalResult result) {

        if (result == null) {
            return 0.0;
        }

        return result.getScore();
    }
}