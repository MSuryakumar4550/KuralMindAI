package com.kuralmindai.service.embedding.util;

public class CosineSimilarity {

    private CosineSimilarity() {
    }

    public static double calculate(float[] a, float[] b) {

        if (a == null || b == null) {
            return 0.0;
        }

        if (a.length != b.length) {
            throw new IllegalArgumentException(
                    "Embedding dimensions do not match.");
        }

        double dot = 0.0;
        double normA = 0.0;
        double normB = 0.0;

        for (int i = 0; i < a.length; i++) {

            dot += a[i] * b[i];

            normA += a[i] * a[i];

            normB += b[i] * b[i];
        }

        if (normA == 0 || normB == 0) {
            return 0.0;
        }

        return dot / (Math.sqrt(normA) * Math.sqrt(normB));
    }

}