package com.kuralmindai.service.embedding.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class KuralEmbedding {

    private int kuralNumber;

    private float[] embedding;

}