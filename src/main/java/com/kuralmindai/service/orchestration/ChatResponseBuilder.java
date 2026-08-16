package com.kuralmindai.service.orchestration;

import com.kuralmindai.dto.ChatResponse;
import com.kuralmindai.entity.Kural;
import org.springframework.stereotype.Service;

@Service
public class ChatResponseBuilder {
    
    public ChatResponse buildResponse(Kural kural, String aiResponse, String dynamicSimpleMeaning) {
        String finalSimpleMeaning = (dynamicSimpleMeaning != null && !dynamicSimpleMeaning.isBlank()) ? dynamicSimpleMeaning : kural.getSimpleMeaning();
        return ChatResponse.builder()
                .kuralNumber(kural.getId())
                .chapter(kural.getChapter() != null ? kural.getChapter().getNameTamil() : "Chapter " + (((kural.getId() - 1) / 10) + 1))
                .chapterEnglish(kural.getChapter() != null ? kural.getChapter().getNameEnglish() : "Thirukkural Chapter")
                .tamilLine1(kural.getLine1())
                .tamilLine2(kural.getLine2())
                .translation(kural.getTranslationEnglish())
                .explanation(finalSimpleMeaning != null && !finalSimpleMeaning.isBlank() ? finalSimpleMeaning : kural.getExplanationEnglish())
                .simpleMeaning(finalSimpleMeaning)
                .simpleMeaningTamil(kural.getMv() != null ? kural.getMv() : kural.getExplanationTamil())
                .aiResponse(aiResponse)
                .build();
    }
}
