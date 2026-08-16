package com.kuralmindai.service.embedding.store;

import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

@Component
public class EmbeddingStore {

    private final Map<Integer, float[]> embeddingMap = new HashMap<>();

    public void put(Integer kuralNumber, float[] embedding) {
        embeddingMap.put(kuralNumber, embedding);
    }

    public float[] get(Integer kuralNumber) {
        return embeddingMap.get(kuralNumber);
    }

    public Map<Integer, float[]> getAll() {
        return embeddingMap;
    }

    public int size() {
        return embeddingMap.size();
    }
}