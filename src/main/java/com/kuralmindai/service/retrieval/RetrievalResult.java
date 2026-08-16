package com.kuralmindai.service.retrieval;

import com.kuralmindai.entity.Kural;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RetrievalResult {

    private Kural kural;

    private double score;

    private String source;

    private String reason;

}