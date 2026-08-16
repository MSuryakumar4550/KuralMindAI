package com.kuralmindai.util;

public class CosineSimilarityUtil {

    private CosineSimilarityUtil() {
    }

    public static double cosineSimilarity(float[] a, float[] b) {

        if (a == null || b == null) {
            return 0.0;
        }

        if (a.length != b.length) {
            return 0.0;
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

    public static float[] normalize(float[] vector) {
        if (vector == null || vector.length == 0) {
            return vector;
        }

        double sumSquares = 0.0;
        for (float value : vector) {
            sumSquares += value * value;
        }

        if (sumSquares == 0.0) {
            return vector;
        }

        float norm = (float) Math.sqrt(sumSquares);
        float[] normalized = new float[vector.length];
        for (int i = 0; i < vector.length; i++) {
            normalized[i] = vector[i] / norm;
        }

        return normalized;
    }
}