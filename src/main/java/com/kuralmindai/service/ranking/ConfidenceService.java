package com.kuralmindai.service.ranking;

import org.springframework.stereotype.Service;

@Service
public class ConfidenceService {

    public double calculate(double keywordScore,
            double semanticScore) {

        return (keywordScore + semanticScore) / 2.0;
    }
}