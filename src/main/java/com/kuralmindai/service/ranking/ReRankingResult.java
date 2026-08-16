package com.kuralmindai.service.ranking;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReRankingResult {

    private Integer selectedKuralId;

    private double confidenceScore;

    private String reasoning;

    @Builder.Default
    private List<Integer> alternativeKuralIds = new ArrayList<>();

    @Builder.Default
    private Map<Integer, String> rejectedReasons = new HashMap<>();

}
