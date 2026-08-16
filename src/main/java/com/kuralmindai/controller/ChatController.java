package com.kuralmindai.controller;

import com.kuralmindai.dto.ChatResponse;
import com.kuralmindai.entity.Conversation;
import com.kuralmindai.entity.User;
import com.kuralmindai.service.GroqService;

import com.kuralmindai.service.history.HistoryService;
import com.kuralmindai.service.orchestration.AIOrchestratorService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ChatController {

    private final AIOrchestratorService aiOrchestratorService;
    private final GroqService groqService;
    private final HistoryService historyService;
    private final com.kuralmindai.service.security.GuestRateLimiterService guestRateLimiterService;
      
    /** Lightweight health-check endpoint — used by the frontend ConnectivityBadge. */
    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok");
    }

    private String getClientIp(jakarta.servlet.http.HttpServletRequest request) {
        String xf = request.getHeader("X-Forwarded-For");
        if (xf == null || xf.isBlank()) {
            return request.getRemoteAddr();
        }
        return xf.split(",")[0].trim();
    }

    @GetMapping("/wisdom")
    public ResponseEntity<?> getWisdom(
            @RequestParam("q") String query,
            @RequestParam(defaultValue = "English") String lang,
            @RequestParam(value = "kuralNumber", required = false) Integer kuralNumber,
            @AuthenticationPrincipal User user,
            jakarta.servlet.http.HttpServletRequest httpRequest) {

        if (user == null) {
            String clientIp = getClientIp(httpRequest);
            if (!guestRateLimiterService.tryAcquireWisdom(clientIp)) {
                return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                        .body(Map.of(
                                "error", "GUEST_WISDOM_LIMIT_REACHED",
                                "message", "You've reached your free 7 guest wisdom searches for today. Please sign in or create an account to unlock unlimited searches!",
                                "remaining", 0
                        ));
            }
        }

        ChatResponse response = aiOrchestratorService.getWisdom(query, lang, kuralNumber);

        // If user is logged in, save the wisdom search trajectory to database
        if (user != null && response != null) {
            try {
                historyService.saveWisdomSearch(user, query, response);
            } catch (Exception e) {
                // Log and don't block response
            }
        }

        return ResponseEntity.ok(response);
    }

    @SuppressWarnings("unchecked")
    @PostMapping("/chat")
    public ResponseEntity<?> handleChat(
            @RequestBody Map<String, Object> request,
            @AuthenticationPrincipal User user,
            jakarta.servlet.http.HttpServletRequest httpRequest) {

        if (user == null) {
            String clientIp = getClientIp(httpRequest);
            if (!guestRateLimiterService.tryAcquireChat(clientIp)) {
                return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                        .body(Map.of(
                                "error", "GUEST_CHAT_LIMIT_REACHED",
                                "message", "You've reached your 3 free guest follow-up questions. Please sign in or create an account to continue chatting!",
                                "remaining", 0
                        ));
            }
        }

        String message = (String) request.get("message");
        String lang = (String) request.getOrDefault("lang", "English");
        Integer kuralNumber = null;
        if (request.get("kuralNumber") != null) {
            kuralNumber = ((Number) request.get("kuralNumber")).intValue();
        }

        List<Map<String, String>> history = null;
        if (request.get("history") != null) {
            history = (List<Map<String, String>>) request.get("history");
        }

        Map<String, Object> chatResult = aiOrchestratorService.chatFollowUp(message, kuralNumber, lang, history);

        // If user is logged in and conversationId is provided in request
        if (user != null && request.get("conversationId") != null) {
            try {
                UUID convId = UUID.fromString((String) request.get("conversationId"));
                String reply = (String) chatResult.get("reply");
                historyService.saveChatMessage(user, convId, message, reply);
            } catch (Exception e) {
                // Ignore silent save error
            }
        }

        return ResponseEntity.ok(chatResult);
    }

    // -------------------------------------------------------------------------
    // History REST APIs
    // -------------------------------------------------------------------------

    @GetMapping("/conversations")
    public ResponseEntity<?> getUserConversations(@AuthenticationPrincipal User user) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Not authenticated"));
        }
        return ResponseEntity.ok(historyService.getUserConversations(user));
    }

    @GetMapping("/conversations/{id}")
    public ResponseEntity<?> getConversationDetails(
            @PathVariable("id") String idStr,
            @AuthenticationPrincipal User user) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Not authenticated"));
        }
        try {
            UUID convId = UUID.fromString(idStr);
            Map<String, Object> details = historyService.getConversationDetails(convId, user);
            if (details == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Conversation not found"));
            }
            return ResponseEntity.ok(details);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid conversation ID format"));
        }
    }

    @DeleteMapping("/conversations/{id}")
    public ResponseEntity<?> deleteConversation(
            @PathVariable("id") String idStr,
            @AuthenticationPrincipal User user) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Not authenticated"));
        }
        try {
            UUID convId = UUID.fromString(idStr);
            boolean deleted = historyService.deleteConversation(convId, user);
            if (!deleted) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Conversation not found"));
            }
            return ResponseEntity.ok(Map.of("message", "Conversation deleted successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid conversation ID format"));
        }
    }


}
