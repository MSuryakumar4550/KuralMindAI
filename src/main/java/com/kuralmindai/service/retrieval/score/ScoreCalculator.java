package com.kuralmindai.service.retrieval.score;

import org.springframework.stereotype.Component;

@Component
public class ScoreCalculator {

    public double score(
            MatchType type,
            double fieldWeight
    ){

        return switch (type){

            case EXACT -> fieldWeight + 6;

            case SYNONYM -> fieldWeight + 4;

            case PHRASE -> fieldWeight + 8;

            case PARTIAL -> fieldWeight + 2;

        };

    }

}