package com.kuralmindai.service;

import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class SynonymServiceImpl implements SynonymService {

    // Internal dictionary
    private static final Map<String, List<String>> SYNONYMS = Map.of(
            "career", Arrays.asList("job", "profession", "future", "work", "employment"),
            "friend", Arrays.asList("friendship", "trust", "companion", "relationship"),
            "study", Arrays.asList("education", "college", "exam", "learning"),
            "money", Arrays.asList("wealth", "finance", "income"),
            "family", Arrays.asList("parents", "mother", "father", "children"),
            "stress", Arrays.asList("pressure", "anxiety", "tension")
    );

    @Override
    public Map<String, Boolean> expand(List<String> tokens) {
        Map<String, Boolean> expanded = new HashMap<>();

        for (String token : tokens) {
            // Add the original token as exact match (true)
            expanded.put(token, true);
            
            // Check dictionary for synonyms
            if (SYNONYMS.containsKey(token)) {
                for (String synonym : SYNONYMS.get(token)) {
                    // Only add as synonym if it hasn't been added as an exact match already
                    expanded.putIfAbsent(synonym, false);
                }
            }
        }
        
        return expanded;
    }
}
