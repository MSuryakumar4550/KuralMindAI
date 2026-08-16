package com.kuralmindai.service.history;

import com.kuralmindai.dto.ChatResponse;
import com.kuralmindai.entity.Conversation;
import com.kuralmindai.entity.Message;
import com.kuralmindai.entity.User;
import com.kuralmindai.repository.ConversationRepository;
import com.kuralmindai.repository.MessageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HistoryService {

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;

    @Transactional
    public Conversation saveWisdomSearch(User user, String query, ChatResponse wisdom) {
        if (user == null) return null;

        Conversation conv = new Conversation();
        conv.setUser(user);
        conv.setTitle(query != null && !query.isBlank() ? query : "Kural № " + wisdom.getKuralNumber());
        conv = conversationRepository.save(conv);

        // Save User Query Message
        Message userMsg = new Message();
        userMsg.setConversation(conv);
        userMsg.setRole("USER");
        userMsg.setContent(query != null ? query : "");
        messageRepository.save(userMsg);

        // Save Assistant Wisdom Reflection Message
        Message assistantMsg = new Message();
        assistantMsg.setConversation(conv);
        assistantMsg.setRole("ASSISTANT");
        assistantMsg.setContent(wisdom.getAiResponse() != null ? wisdom.getAiResponse() : "");
        messageRepository.save(assistantMsg);

        return conv;
    }

    @Transactional
    public void saveChatMessage(User user, UUID conversationId, String userContent, String assistantContent) {
        if (user == null || conversationId == null) return;

        Conversation conv = conversationRepository.findByIdAndUser(conversationId, user).orElse(null);
        if (conv == null) return;

        // User Message
        Message uMsg = new Message();
        uMsg.setConversation(conv);
        uMsg.setRole("USER");
        uMsg.setContent(userContent != null ? userContent : "");
        messageRepository.save(uMsg);

        // Assistant Message
        Message aMsg = new Message();
        aMsg.setConversation(conv);
        aMsg.setRole("ASSISTANT");
        aMsg.setContent(assistantContent != null ? assistantContent : "");
        messageRepository.save(aMsg);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getUserConversations(User user) {
        if (user == null) return List.of();

        return conversationRepository.findByUserOrderByCreatedAtDesc(user).stream().map(c -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", c.getId().toString());
            map.put("title", c.getTitle());
            map.put("createdAt", c.getCreatedAt() != null ? c.getCreatedAt().toString() : "");
            map.put("updatedAt", c.getUpdatedAt() != null ? c.getUpdatedAt().toString() : "");
            return map;
        }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getConversationDetails(UUID id, User user) {
        if (user == null) return null;

        Conversation conv = conversationRepository.findByIdAndUser(id, user).orElse(null);
        if (conv == null) return null;

        List<Message> msgs = messageRepository.findByConversationOrderByCreatedAtAsc(conv);
        List<Map<String, String>> messageList = msgs.stream().map(m -> Map.of(
                "id", m.getId().toString(),
                "role", m.getRole(),
                "content", m.getContent() != null ? m.getContent() : "",
                "createdAt", m.getCreatedAt() != null ? m.getCreatedAt().toString() : ""
        )).collect(Collectors.toList());

        Map<String, Object> result = new HashMap<>();
        result.put("id", conv.getId().toString());
        result.put("title", conv.getTitle());
        result.put("createdAt", conv.getCreatedAt() != null ? conv.getCreatedAt().toString() : "");
        result.put("messages", messageList);

        return result;
    }

    @Transactional
    public boolean deleteConversation(UUID id, User user) {
        if (user == null) return false;
        Conversation conv = conversationRepository.findByIdAndUser(id, user).orElse(null);
        if (conv == null) return false;

        conversationRepository.delete(conv);
        return true;
    }
}
