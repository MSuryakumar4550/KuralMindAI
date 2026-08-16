package com.kuralmindai.service.embedding;

import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

@Component
public class EmbeddingCache {

    private final Map<Integer, float[]> cache = new HashMap<>();

    public void put(Integer kuralNumber, float[] embedding) {
        cache.put(kuralNumber, embedding);
    }

    public float[] get(Integer kuralNumber) {
        return cache.get(kuralNumber);
    }

    public Map<Integer, float[]> getAll() {
        return cache;
    }

    public int size() {
        return cache.size();
    }
}