package com.kuralmindai.service.detector;

import org.springframework.stereotype.Service;

import com.kuralmindai.service.model.ConversationStage;

@Service
public class ConversationStageDetectorService {

    public ConversationStage detect(String message) {

        if (message == null || message.isBlank()) {
            return ConversationStage.INITIAL;
        }

        String text = message.toLowerCase().trim();

        if (contains(text,
                "thank",
                "thanks",
                "thank you")) {

            return ConversationStage.GRATITUDE;
        }

        if (contains(text,
                "bye",
                "goodbye",
                "see you")) {

            return ConversationStage.CLOSING;
        }

        if (contains(text,
                "what next",
                "now what",
                "next step",
                "what should i do now")) {

            return ConversationStage.ACTION;
        }

        if (contains(text,
                "not understood",
                "explain simply",
                "simpler",
                "can you explain",
                "i don't understand")) {

            return ConversationStage.CLARIFICATION;
        }

        if (contains(text,
                "what if",
                "if it fails",
                "will it work",
                "i'm scared",
                "what happens if")) {

            return ConversationStage.DOUBT;
        }

        if (contains(text,
                "i think",
                "i feel",
                "now i understand",
                "okay",
                "fine")) {

            return ConversationStage.REFLECTION;
        }

        if (text.split("\\s+").length < 8) {
            return ConversationStage.FOLLOW_UP;
        }

        return ConversationStage.INITIAL;
    }

    private boolean contains(String text, String... patterns) {

        for (String p : patterns) {
            if (text.contains(p)) {
                return true;
            }
        }

        return false;
    }
}