package com.kuralmindai.service.memory;

import com.kuralmindai.entity.Kural;
import com.kuralmindai.service.model.QueryAnalysis;
import com.kuralmindai.service.model.WisdomMemory;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;

@Service
@RequiredArgsConstructor
public class WisdomMemoryServiceImpl implements WisdomMemoryService {

    @Override
    public WisdomMemory buildWisdomMemory(String conversationHistory, QueryAnalysis analysis) {
        WisdomMemory memory = WisdomMemory.builder()
                .previousKurals(new ArrayList<>())
                .adviceAlreadyGiven(new ArrayList<>())
                .reflectionQuestionsAsked(new ArrayList<>())
                .build();

        if (analysis != null) {
            if (analysis.getTopic() != null) {
                memory.setCurrentTopic(analysis.getTopic().name());
            }
            if (analysis.getEmotion() != null) {
                memory.setCurrentEmotion(analysis.getEmotion().name());
            }
        }

        if (conversationHistory != null && !conversationHistory.trim().isEmpty()) {
            memory.getAdviceAlreadyGiven().add("Previous history context present");
        }

        return memory;
    }

    @Override
    public void updateMemory(WisdomMemory memory, Kural selectedKural, String aiResponse, QueryAnalysis analysis) {
        if (memory == null) return;

        if (selectedKural != null) {
            if (memory.getPreviousKurals() == null) {
                memory.setPreviousKurals(new ArrayList<>());
            }
            if (!memory.getPreviousKurals().contains(selectedKural)) {
                memory.getPreviousKurals().add(selectedKural);
            }
        }

        if (aiResponse != null && !aiResponse.trim().isEmpty()) {
            if (memory.getAdviceAlreadyGiven() == null) {
                memory.setAdviceAlreadyGiven(new ArrayList<>());
            }
            String snippet = aiResponse.length() > 100 ? aiResponse.substring(0, 100) + "..." : aiResponse;
            memory.getAdviceAlreadyGiven().add(snippet);
        }

        if (analysis != null) {
            if (analysis.getTopic() != null) {
                memory.setCurrentTopic(analysis.getTopic().name());
            }
            if (analysis.getEmotion() != null) {
                memory.setCurrentEmotion(analysis.getEmotion().name());
            }
        }
    }
}
