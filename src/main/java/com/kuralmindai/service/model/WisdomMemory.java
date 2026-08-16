package com.kuralmindai.service.model;

import com.kuralmindai.entity.Kural;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WisdomMemory {

    @Builder.Default
    private List<Kural> previousKurals = new ArrayList<>();

    @Builder.Default
    private List<String> adviceAlreadyGiven = new ArrayList<>();

    @Builder.Default
    private List<String> reflectionQuestionsAsked = new ArrayList<>();

    private String currentTopic;

    private String currentEmotion;

    private String currentLesson;

    private String currentPrinciple;

}
