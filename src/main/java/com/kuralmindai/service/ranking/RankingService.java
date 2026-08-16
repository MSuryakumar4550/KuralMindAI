package com.kuralmindai.service.ranking;

import com.kuralmindai.service.retrieval.RetrievalResult;

public interface RankingService {

    RetrievalResult rank(

            RetrievalResult keyword,

            RetrievalResult semantic

    );

}