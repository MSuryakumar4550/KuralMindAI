package com.kuralmindai.service.evaluation;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EvaluationResult {

    private double kuralRelevance;

    private double userRelevance;

    private double empathy;

    private double actionability;

    private double repetition;

    private double overallScore;

    private boolean passed;

    private String feedback;

}
