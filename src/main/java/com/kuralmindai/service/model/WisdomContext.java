package com.kuralmindai.service.model;

import com.kuralmindai.entity.Kural;
import com.kuralmindai.service.retrieval.RetrievalResult;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WisdomContext {

    private String userQuery;

    private QueryAnalysis queryAnalysis;

    @Builder.Default
    private List<RetrievalResult> candidateKurals = new ArrayList<>();

    private Kural selectedKural;

    @Builder.Default
    private List<Integer> alternativeKurals = new ArrayList<>();

    private WisdomMemory memory;

    private GuidanceStyle guidanceStyle;

    private String wisdomReasoning;

    @Builder.Default
    private String language = "en";

}
