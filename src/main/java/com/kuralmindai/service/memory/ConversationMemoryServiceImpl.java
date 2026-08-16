package com.kuralmindai.service.memory;

import org.springframework.stereotype.Service;

@Service
public class ConversationMemoryServiceImpl
        implements ConversationMemoryService {

    @Override
    public String buildContext(String conversationHistory) {

        if (conversationHistory == null ||
                conversationHistory.isBlank()) {

            return "No previous conversation.";
        }

        /*
         * Phase 1
         *
         * Later we'll summarize automatically
         * using an LLM.
         */

        return conversationHistory;
    }
}