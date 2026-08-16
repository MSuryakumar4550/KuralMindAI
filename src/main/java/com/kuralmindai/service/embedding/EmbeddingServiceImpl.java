package com.kuralmindai.service.embedding;

import org.springframework.stereotype.Service;

@Service
public class EmbeddingServiceImpl implements EmbeddingService {

    @Override
    public float[] embed(String text) {

        // Temporary implementation
        return new float[384];

    }
}