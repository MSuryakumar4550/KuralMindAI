package com.kuralmindai.service;

import com.kuralmindai.entity.Kural;
import com.kuralmindai.repository.KuralRepository;
import com.kuralmindai.util.TextNormalizationUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class KeywordKuralSearchService implements KuralSearchService {

    private final KuralRepository kuralRepository;
    private final SynonymService synonymService;

    @Override
    public List<Kural> search(String query) {
        if (query == null || query.trim().isEmpty()) {
            return Collections.emptyList();
        }

        List<String> originalTokens = TextNormalizationUtil.normalizeAndTokenize(query);
        Map<String, Boolean> searchTokens = synonymService.expand(originalTokens);

        return kuralRepository.getAllKurals().stream()
                .map(kural -> scoreKural(kural, searchTokens))
                .filter(scoredKural -> scoredKural.getMatchScore() != null && scoredKural.getMatchScore() > 0)
                .sorted(Comparator.comparingDouble(Kural::getMatchScore).reversed())
                .limit(5)
                .collect(Collectors.toList());
    }

    private Kural scoreKural(Kural original, Map<String, Boolean> searchTokens) {
        double totalScore = 0.0;
        Set<String> matchedKeywords = new HashSet<>();
        Set<String> matchedFields = new HashSet<>();

        for (Map.Entry<String, Boolean> entry : searchTokens.entrySet()) {
            String token = entry.getKey();
            boolean isExactToken = entry.getValue();
            double matchTypeWeight = isExactToken ? 5.0 : 3.0; // Exact +5, Synonym +3

            totalScore += scoreField(original.getTranslationEnglish(), token, matchTypeWeight, 5.0, "translation", matchedKeywords, matchedFields);
            totalScore += scoreField(original.getExplanationEnglish(), token, matchTypeWeight, 4.0, "explanation", matchedKeywords, matchedFields);
            
            // Commentary matches
            totalScore += scoreField(original.getMv(), token, matchTypeWeight, 3.0, "commentary (mv)", matchedKeywords, matchedFields);
            totalScore += scoreField(original.getSp(), token, matchTypeWeight, 3.0, "commentary (sp)", matchedKeywords, matchedFields);
            totalScore += scoreField(original.getMk(), token, matchTypeWeight, 3.0, "commentary (mk)", matchedKeywords, matchedFields);
            
            // Tamil text matches
            totalScore += scoreField(original.getLine1(), token, matchTypeWeight, 5.0, "tamil line 1", matchedKeywords, matchedFields);
            totalScore += scoreField(original.getLine2(), token, matchTypeWeight, 5.0, "tamil line 2", matchedKeywords, matchedFields);
            totalScore += scoreField(original.getCouplet(), token, matchTypeWeight, 5.0, "tamil couplet", matchedKeywords, matchedFields);
            
            // Transliteration matches
            totalScore += scoreField(original.getTransliteration1(), token, matchTypeWeight, 2.0, "transliteration", matchedKeywords, matchedFields);
            totalScore += scoreField(original.getTransliteration2(), token, matchTypeWeight, 2.0, "transliteration", matchedKeywords, matchedFields);
        }

        if (totalScore > 0) {
            Kural scoredKural = new Kural(original); // Clone to avoid mutating shared repository instances
            scoredKural.setMatchScore(totalScore);
            scoredKural.setMatchedKeywords(new ArrayList<>(matchedKeywords));
            scoredKural.setMatchedFields(new ArrayList<>(matchedFields));
            return scoredKural;
        }

        return original;
    }

    private double scoreField(String field, String token, double matchTypeWeight, double fieldWeight, String fieldName, 
                              Set<String> matchedKeywords, Set<String> matchedFields) {
        if (field == null || field.isBlank()) {
            return 0.0;
        }

        String normalizedField = field.toLowerCase();
        
        // Exact word boundary match
        if (normalizedField.matches(".*\\b" + token + "\\b.*")) {
            matchedKeywords.add(token);
            matchedFields.add(fieldName);
            return fieldWeight + matchTypeWeight;
        }
        
        // Partial match (no word boundary, but still contains it)
        if (normalizedField.contains(token)) {
            matchedKeywords.add(token);
            matchedFields.add(fieldName);
            return fieldWeight + 2.0; // Partial match +2
        }

        return 0.0;
    }
}
