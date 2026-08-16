package com.kuralmindai.service.retrieval;

import com.kuralmindai.entity.Kural;
import com.kuralmindai.service.KeywordKuralSearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class KeywordRetrieverImpl implements KeywordRetriever {

    private final KeywordKuralSearchService keywordSearchService;

    @Override
    public RetrievalResult retrieve(String query) {

        List<Kural> results = keywordSearchService.search(query);

        if (results.isEmpty()) {
            return null;
        }

        Kural best = results.get(0);

        double score = best.getMatchScore() == null
                ? 0
                : best.getMatchScore();

        String reason = "Keyword search matched tokens: ";
        if (best.getMatchedKeywords() != null && !best.getMatchedKeywords().isEmpty()) {
            reason += String.join(", ", best.getMatchedKeywords());
        } else {
            reason += "none";
        }

        return new RetrievalResult(
                best,
                score,
                "KEYWORD",
                reason);

    }

}