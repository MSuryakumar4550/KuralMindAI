package com.kuralmindai.service.retrieval;

import com.kuralmindai.entity.Kural;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ScoreFusionService {

    public Kural fuse(List<Kural> keywordResults,
            List<Kural> semanticResults) {

        if (keywordResults != null && !keywordResults.isEmpty()) {
            return keywordResults.get(0);
        }

        if (semanticResults != null && !semanticResults.isEmpty()) {
            return semanticResults.get(0);
        }

        return null;

    }

}