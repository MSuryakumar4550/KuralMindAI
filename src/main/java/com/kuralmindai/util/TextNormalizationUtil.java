package com.kuralmindai.util;

import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

public class TextNormalizationUtil {

    private static final Set<String> STOP_WORDS = new HashSet<>(Arrays.asList(
            "the", "is", "am", "are", "was", "were",
            "a", "an", "to", "of", "for", "and"
    ));

    public static List<String> normalizeAndTokenize(String query) {
        if (query == null || query.isBlank()) {
            return List.of();
        }

        // 1. Lowercase
        // 2. Remove punctuation and extra spaces
        String normalized = query.toLowerCase().replaceAll("[^a-z0-9\\s]", " ").replaceAll("\\s+", " ").trim();

        // 3. Tokenize into words and filter stop words
        return Arrays.stream(normalized.split("\\s+"))
                .filter(word -> !word.isEmpty() && !STOP_WORDS.contains(word))
                .collect(Collectors.toList());
    }
}
