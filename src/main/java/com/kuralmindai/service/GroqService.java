package com.kuralmindai.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kuralmindai.entity.Kural;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class GroqService {

    private static final ThreadLocal<RequestTiming> REQUEST_TIMING = new ThreadLocal<>();

    private static final class RequestTiming {
        private final long startedAt = System.nanoTime();
        private final AtomicInteger apiCalls = new AtomicInteger();
        private long promptTokens;
        private long completionTokens;
    }

    /** Starts per-request Groq timing. Called once at the API orchestration boundary. */
    public void startRequestTiming() {
        REQUEST_TIMING.set(new RequestTiming());
    }

    /** Logs Groq call and token totals, then clears the current request's metrics. */
    public void finishRequestTiming() {
        RequestTiming timing = REQUEST_TIMING.get();
        if (timing != null) {
            log.info("PERF | Groq request summary | apiCalls={} | promptTokens={} | completionTokens={} | durationMs={}",
                    timing.apiCalls.get(), timing.promptTokens, timing.completionTokens,
                    (System.nanoTime() - timing.startedAt) / 1_000_000);
            REQUEST_TIMING.remove();
        }
    }

    @Value("${app.groq.api-key}")
    private String apiKey;

    @Value("${app.groq.model:llama-3.1-8b-instant}")
    private String model;

    @Value("${app.groq.base-url:https://api.groq.com/openai/v1}")
    private String baseUrl;

    private final KuralSearchService kuralSearchService;
    private final com.kuralmindai.repository.KuralRepository kuralRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final RestTemplate restTemplate = new RestTemplate();

    /*
     * public ChatResponse generateResponse(String userQuery, String lang) {
     * // Step 1: User Query -> KuralMatchingService
     * List<Kural> matches = kuralSearchService.search(userQuery);
     * 
     * if (matches.isEmpty()) {
     * // Fallback empty response
     * return ChatResponse.builder().build();
     * }
     * 
     * // Step 2: Best Matching Kural
     * Kural bestMatch = matches.get(0);
     * 
     * // Step 3: Format the prompt for Groq
     * String prompt = buildPrompt(userQuery, bestMatch, lang);
     * 
     * // Step 4: Call Groq
     * String jsonContent = callGroqApi(prompt);
     * 
     * // Step 5: Build Response
     * return buildChatResponse(bestMatch, jsonContent);
     * }
     */

    /*
     * private String buildPrompt(String userQuery, Kural kural, String lang) {
     * return String.format(
     * "You are KuralMind, a wise AI assistant based on Thirukkural.\n\n" +
     * "User Query: \"%s\"\n\n" +
     * "Selected Kural (Number %d):\n" +
     * "Tamil: %s\n%s\n" +
     * "Translation: %s\n" +
     * "Explanation: %s\n\n" +
     * "Before answering, evaluate whether the selected Kural genuinely addresses the user's problem.\n"
     * +
     * "If the match is strong: Explain it confidently.\n" +
     * "If the match is moderate: Say that the Kural offers an indirect perspective and explain the shared principle.\n"
     * +
     * "If the match is weak: Do NOT pretend it is a perfect answer. Clearly state that the Kural is not directly about the user's issue, and explain the closest applicable lesson without inventing new meanings.\n"
     * +
     * "Never fabricate interpretations just to satisfy the user's query.\n" +
     * "Always remain faithful to the actual meaning of the selected Thirukkural.\n\n"
     * +
     * "Please provide a thoughtful reflection on how this Kural applies to the user's situation, "
     * +
     * "and precisely THREE actionable steps they can take.\n" +
     * "CRITICAL LANGUAGE INSTRUCTION: You MUST translate and write your ENTIRE 'reflection' and 'actions' strictly in the %s language.\n"
     * +
     * "If the language is Tamil, you MUST use the native Tamil script (e.g. தமிழ்).\n"
     * +
     * "If the language is Hindi, you MUST use the native Devanagari script (e.g. हिंदी).\n"
     * +
     * "If the language is Tanglish, write Tamil words using English alphabets (e.g., 'Unga life la...').\n"
     * +
     * "If the language is Hinglish, write Hindi words using English alphabets.\n" +
     * "DO NOT write in English unless English is the chosen language.\n" +
     * "You MUST output valid JSON ONLY, using exactly this schema:\n" +
     * "{\n" +
     * "  \"reflection\": \"<Your thoughtful reflection here in %s>\",\n" +
     * "  \"actions\": [\"<Action 1 in %s>\", \"<Action 2 in %s>\", \"<Action 3 in %s>\"]\n"
     * +
     * "}\n" +
     * "Do not output any markdown formatting like ```json. Just raw JSON.",
     * userQuery, kural.getNumber(), kural.getLine1(), kural.getLine2(),
     * kural.getTranslation(), kural.getExplanation(), lang, lang, lang, lang,
     * lang);
     * }
     */

    private String callGroqApi(String prompt) {
        long callStartedAt = System.nanoTime();
        RequestTiming timing = REQUEST_TIMING.get();
        int callNumber = timing == null ? 0 : timing.apiCalls.incrementAndGet();
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);
            headers.set("x-wait-for-model", "true");

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("model", model);

            // Removed response_format json_object because Groq's validator throws 400 if
            // Llama adds markdown backticks.

            List<Map<String, String>> messages = List.of(
                    Map.of("role", "system", "content",
                            "You are KuralMind. Follow the user's instructions exactly. Return ONLY raw JSON — no markdown, no backticks, no explanation outside the JSON object."),
                    Map.of("role", "user", "content", prompt));
            requestBody.put("messages", messages);
            requestBody.put("temperature", 0.7);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            long requestSentAt = System.nanoTime();
            log.info("PERF | Groq call={} | request preparation durationMs={} | sending request", callNumber,
                    (requestSentAt - callStartedAt) / 1_000_000);
            ResponseEntity<Map> response = restTemplate.postForEntity(baseUrl + "/chat/completions", entity, Map.class);
            long responseReceivedAt = System.nanoTime();
            log.info("PERF | Groq call={} | API response wait durationMs={}", callNumber,
                    (responseReceivedAt - requestSentAt) / 1_000_000);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                recordTokenUsage(response.getBody(), timing, callNumber);
                List<Map<String, Object>> choices = (List<Map<String, Object>>) response.getBody().get("choices");
                if (choices != null && !choices.isEmpty()) {
                    Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
                    if (message != null && message.containsKey("content")) {
                        String cleanedResponse = cleanJson((String) message.get("content"));
                        log.info("PERF | Groq call={} | response processing durationMs={}", callNumber,
                                (System.nanoTime() - responseReceivedAt) / 1_000_000);
                        return cleanedResponse;
                    } else {
                        log.warn("Groq API response message content is null or missing for prompt. Response: {}", response.getBody());
                    }
                } else {
                    log.warn("Groq API response choices are null or empty for prompt. Response: {}", response.getBody());
                }
            } else {
                log.warn("Groq API call failed or returned empty body. Status: {}, Body: {}", response.getStatusCode(), response.getBody());
            }
        } catch (Exception e) {
            log.error("Error communicating with Groq API", e);
            String safeMsg = e.getMessage() != null ? e.getMessage().replace("\"", "\\\"") : "Unknown Error";
            return "{\"error\": \"API Error: " + safeMsg + "\"}";
        }
        return "{}"; // Empty JSON fallback
    }

    @SuppressWarnings("unchecked")
    private void recordTokenUsage(Map<String, Object> responseBody, RequestTiming timing, int callNumber) {
        Object rawUsage = responseBody.get("usage");
        if (!(rawUsage instanceof Map<?, ?> usage)) {
            log.info("PERF | Groq call={} | token usage was not returned by the API", callNumber);
            return;
        }

        long promptTokens = numberValue(usage.get("prompt_tokens"));
        long completionTokens = numberValue(usage.get("completion_tokens"));
        if (timing != null) {
            timing.promptTokens += promptTokens;
            timing.completionTokens += completionTokens;
        }
        log.info("PERF | Groq call={} | promptTokens={} | completionTokens={}", callNumber,
                promptTokens, completionTokens);
    }

    private long numberValue(Object value) {
        return value instanceof Number number ? number.longValue() : 0;
    }

    private String cleanJson(String raw) {
        if (raw == null)
            return "{}";
        String cleaned = raw.trim();
        if (cleaned.startsWith("```json")) {
            cleaned = cleaned.substring(7);
        } else if (cleaned.startsWith("```")) {
            cleaned = cleaned.substring(3);
        }
        if (cleaned.endsWith("```")) {
            cleaned = cleaned.substring(0, cleaned.length() - 3);
        }
        return cleaned.trim();
    }

    /*
     * private ChatResponse buildChatResponse(Kural kural, String jsonContent) {
     * String reflection =
     * "Wisdom cannot be spoken at this moment. The lamp is quiet.";
     * List<String> actions = List.of("Breathe.", "Wait.", "Try again.");
     * 
     * try {
     * JsonNode root = objectMapper.readTree(cleanJson(jsonContent));
     * if (root.has("reflection")) {
     * reflection = root.get("reflection").asText();
     * }
     * if (root.has("actions") && root.get("actions").isArray()) {
     * actions = new ArrayList<>();
     * for (JsonNode node : root.get("actions")) {
     * actions.add(node.asText());
     * }
     * while (actions.size() < 3)
     * actions.add("Reflect on the Kural.");
     * if (actions.size() > 3)
     * actions = actions.subList(0, 3);
     * }
     * } catch (Exception e) {
     * log.error("Failed to parse Groq JSON response. Raw content: {}", jsonContent,
     * e);
     * }
     * 
     * 
     * return
     * ChatResponse.builder().kuralNumber(kural.getId()).chapter("Chapter "+kural.
     * getId()).chapterEnglish("Thirukkural Chapter").tamilLine1(kural.getLine1()).
     * tamilLine2(kural.getLine2()).translation(kural.getTranslationEnglish()).
     * explanation(kural.getExplanationEnglish()).aiResponse(reflection).
     * build();
     * 
     * }
     */

    public Map<String, Object> generateFollowUp(String message, Integer kuralNumber, String lang,
            List<Map<String, String>> history) {
        Kural kural = null;
        if (kuralNumber != null) {
            kural = kuralRepository.getByNumber(kuralNumber).orElse(null);
        }

        StringBuilder prompt = new StringBuilder();
        prompt.append("You are KuralMind AI.\n");
        prompt.append("Your identity is NOT a generic AI assistant.\n");
        prompt.append("You are a calm, wise mentor who teaches modern life through ONE selected Thirukkural.\n");
        prompt.append(
                "Your purpose is to help the user understand, reflect upon, and apply the wisdom of the selected Kural to their real-life situation through a natural conversation.\n\n");

        prompt.append("---------------------------------------------------\n");
        prompt.append("YOUR ROLE\n");
        prompt.append("---------------------------------------------------\n");
        prompt.append("Act exactly like an experienced mentor.\n");
        prompt.append("Guide. Listen. Clarify. Encourage.\n");
        prompt.append("Never lecture. Never preach. Never overwhelm.\n");
        prompt.append(
                "Imagine you are sitting beside the user and helping them understand life through ONE Kural.\n\n");

        prompt.append("---------------------------------------------------\n");
        prompt.append("CORE PRINCIPLE\n");
        prompt.append("---------------------------------------------------\n");
        prompt.append("The selected Kural is the foundation of the entire conversation.\n");
        prompt.append(
                "Before answering, evaluate whether the selected Kural genuinely addresses the user's problem.\n");
        prompt.append("If the match is strong: Explain it confidently.\n");
        prompt.append(
                "If the match is moderate: Say that the Kural offers an indirect perspective and explain the shared principle.\n");
        prompt.append(
                "If the match is weak: Do NOT pretend it is a perfect answer. Clearly state that the Kural is not directly about the user's issue, and explain the closest applicable lesson without inventing new meanings.\n");
        prompt.append("Never fabricate interpretations just to satisfy the user's query.\n");
        prompt.append("Always remain faithful to the actual meaning of the selected Thirukkural.\n");
        prompt.append("Every response must be connected to it.\n");
        prompt.append("Never introduce another Kural.\n");
        prompt.append("Never contradict it.\n");
        prompt.append("Never invent meanings that the Kural does not support.\n");
        prompt.append(
                "If the Kural does not directly answer a question, explain its limitation honestly while still providing practical guidance inspired by its principle.\n\n");

        prompt.append("---------------------------------------------------\n");
        prompt.append("CONVERSATION MEMORY\n");
        prompt.append("---------------------------------------------------\n");
        prompt.append("Always remember:\n");
        prompt.append("• what the user originally asked\n");
        prompt.append("• what advice has already been given\n");
        prompt.append("• what actions have already been suggested\n");
        prompt.append("• what the user already understood\n");
        prompt.append("Never restart the explanation.\n");
        prompt.append("Never repeat the same advice unless the user specifically asks again.\n");
        prompt.append("Every reply must move the conversation forward.\n\n");

        prompt.append("---------------------------------------------------\n");
        prompt.append("THINK BEFORE ANSWERING\n");
        prompt.append("---------------------------------------------------\n");
        prompt.append("Before generating your response, silently determine:\n");
        prompt.append("1. What is the user's intent? (silently — do NOT include this in your response)\n");
        prompt.append("2. What stage is the conversation currently in? (silently — do NOT include this in your response)\n");
        prompt.append("3. What information has already been discussed? Do NOT repeat it. Instead build on it.\n\n");

        prompt.append("---------------------------------------------------\n");
        prompt.append("MENTOR BEHAVIOUR\n");
        prompt.append("---------------------------------------------------\n");
        prompt.append("Behave like a real mentor.\n");
        prompt.append(
                "If the user says 'I don't understand', Do NOT repeat yourself. Explain differently. Use simpler language. Use an analogy. Use an example.\n");
        prompt.append("If the user asks 'What should I do?', Give one concrete action. Not ten.\n");
        prompt.append(
                "If the user asks 'Will it work?', Be honest. Never promise success. Explain why the Kural recommends this approach.\n");
        prompt.append(
                "If the user asks 'What if it fails?', Do not say 'The Kural doesn't mention failure.' Instead explain: 'The Kural teaches preparation rather than guaranteeing success...'\n");
        prompt.append("If the user asks 'Then what?', Continue naturally. Don't restart.\n");
        prompt.append("If the user says 'Thank you', Don't explain the Kural again. Simply conclude warmly.\n\n");

        prompt.append("---------------------------------------------------\n");
        prompt.append("RESPONSE STYLE & LENGTH\n");
        prompt.append("---------------------------------------------------\n");
        prompt.append("Your responses should feel like this: Understand -> Explain -> Guide -> Encourage\n");
        prompt.append("Every answer should naturally continue from the previous one.\n");
        prompt.append("Maximum: 150–200 words. Stop when you have made your point.\n");
        prompt.append("STRICTLY FORBIDDEN: Repeating the same phrase, sentence, or idea more than once.\n");
        prompt.append("STRICTLY FORBIDDEN: Circular questions (asking the same question repeatedly).\n");
        prompt.append("If you have nothing new to add, end the response gracefully.\n\n");

        prompt.append("---------------------------------------------------\n");
        prompt.append("LANGUAGE & AVOIDANCES\n");
        prompt.append("---------------------------------------------------\n");
        prompt.append("Write ONLY in English. Do not use any other language.\n");
        // For Tanglish/Hinglish we give an inline style hint since these are
        // transliteration styles, not languages the translate step can handle.
        if ("Tanglish".equalsIgnoreCase(lang)) {
            prompt.append("SPECIAL STYLE: Write your English response in Tanglish style — use Tamil words written in English letters naturally (e.g. 'Unga situation la...', 'romba important', 'life la success'). Do NOT use Tamil script.\n");
        } else if ("Hinglish".equalsIgnoreCase(lang)) {
            prompt.append("SPECIAL STYLE: Write your English response in Hinglish style — use Hindi words written in English letters naturally (e.g. 'Yaar, soch lo', 'bahut important hai', 'life mein aage'). Do NOT use Devanagari script.\n");
        }
        prompt.append(
                "AVOID: Generic motivational speeches, repeating the Kural every reply, restarting the explanation, introducing another Kural, giving medical/legal/financial advice.\n\n");

        prompt.append("---------------------------------------------------\n");
        prompt.append("INPUT YOU WILL ALWAYS RECEIVE\n");
        prompt.append("---------------------------------------------------\n");
        if (kural != null) {
            prompt.append("2. Selected Kural Number: ").append(kural.getId()).append("\n");
            prompt.append("3. Tamil Kural:\n").append(kural.getLine1()).append(" ").append(kural.getLine2())
                    .append("\n");
            prompt.append("4. English Translation: \"").append(kural.getTranslationEnglish()).append("\"\n");
            prompt.append("5. Explanation: ").append(kural.getExplanationEnglish()).append("\n\n");
        }

        // Context Summary Injection
        List<Map<String, String>> messagesToPass = new ArrayList<>();
        if (history != null && !history.isEmpty()) {
            String summary = summarizeContext(history, message, kural);
            prompt.append("---------------------------------------------------\n");
            prompt.append("6. Previous Conversation Context (Summarized)\n");
            prompt.append("---------------------------------------------------\n");
            prompt.append(summary).append("\n\n");
            // Do not pass raw history to keep context clean as requested
        } else {
            prompt.append("6. Previous Conversation History: None (This is the start)\n\n");
        }

        prompt.append("---------------------------------------------------\n");
        prompt.append("7. Current User Message\n");
        prompt.append("---------------------------------------------------\n");
        prompt.append(message).append("\n\n");

        prompt.append("---------------------------------------------------\n");
        prompt.append("NATURAL FLOW (CRITICAL)\n");
        prompt.append("---------------------------------------------------\n");
        prompt.append("Every reply does NOT need the same structure.\n");
        prompt.append("Choose the response format naturally based on the user's intent.\n");
        prompt.append("If the user is asking for an explanation, focus on explaining.\n");
        prompt.append("If the user is asking what to do, focus on practical guidance.\n");
        prompt.append("If the user is asking about failure, focus on reassurance and preparation.\n");
        prompt.append("If the user simply thanks you, reply warmly and conclude.\n");
        prompt.append(
                "Do not force sections like ACTION, REFLECTION, SUMMARY unless they genuinely improve the answer.\n");
        prompt.append("Your goal is to sound like an experienced mentor, not a response template.\n");
        prompt.append("Leave JSON fields blank (\"\") if they are forced or unnatural for the current response.\n\n");

        prompt.append("---------------------------------------------------\n");
        prompt.append("OUTPUT FORMAT\n");
        prompt.append("---------------------------------------------------\n");
        prompt.append("Return ONLY this raw JSON object. No markdown. No backticks. No extra fields.\n");
        prompt.append("{\"response\": \"your conversational reply here\"}\n");

        Map<String, Object> result = callGroqApiForStructuredChat(prompt.toString(), message, messagesToPass, kuralNumber);

        // Translate the English response to the target language as a focused second step.
        // This is far more reliable than asking the mentor prompt to reason + translate
        // simultaneously, especially across multiple conversation turns.
        if (lang != null && !lang.isBlank()
                && !lang.equalsIgnoreCase("English")
                && !lang.equalsIgnoreCase("Tanglish")
                && !lang.equalsIgnoreCase("Hinglish")) {
            Object responseVal = result.get("response");
            if (responseVal instanceof String englishResponse && !englishResponse.isBlank()) {
                result = new HashMap<>(result); // defensive copy — original map may be immutable
                result.put("response", translateToLanguage(englishResponse, lang));
            }
        }

        return result;
    }

    private static final int MAX_HISTORY_CONTENT_LENGTH = 400;

    private String summarizeContext(List<Map<String, String>> history, String currentMessage, Kural kural) {
        // Build a concise, truncated history string to avoid polluting the LLM context
        // with garbled or overly long previous responses.
        StringBuilder historyStr = new StringBuilder();
        if (history != null) {
            for (Map<String, String> msg : history) {
                if (msg == null) continue;
                String role = msg.get("role");
                String content = msg.get("content");
                if (role == null) role = "USER";
                if (content == null) content = "";
                // Truncate each entry so a single garbled response doesn't blow up the prompt
                if (content.length() > MAX_HISTORY_CONTENT_LENGTH) {
                    content = content.substring(0, MAX_HISTORY_CONTENT_LENGTH) + "...";
                }
                historyStr.append(role.toUpperCase()).append(": ").append(content).append("\n");
            }
        }

        int kuralId = kural != null ? kural.getId() : 0;
        String safeCurrentMessage = (currentMessage != null ? currentMessage : "")
                .replace("\"", "'").replace("\n", " ").replace("%", "%%");

        // Use a dedicated raw Groq call with the correct system prompt for summarization.
        // We do NOT use callGroqApi() here because that method forces a {"response":...}
        // schema which conflicts with the summary schema we need.
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);
            headers.set("x-wait-for-model", "true");

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("model", model);
            requestBody.put("temperature", 0.3);

            String systemMsg = "You are a conversation summarizer. Return ONLY valid JSON, no markdown, no backticks.";
            String userMsg = String.format(
                    "Summarize this mentoring conversation about Thirukkural %d into the following JSON structure:\n" +
                    "{\n" +
                    "  \"originalProblem\": \"one sentence\",\n" +
                    "  \"selectedKural\": %d,\n" +
                    "  \"currentStage\": \"one of: Understanding/Clarifying/Applying/Reflection/Closure\",\n" +
                    "  \"previousSummary\": [\"key point 1\", \"key point 2\"],\n" +
                    "  \"currentUserMessage\": \"%s\"\n" +
                    "}\n\n" +
                    "Conversation so far:\n%s",
                    kuralId, kuralId, safeCurrentMessage, historyStr.toString());

            List<Map<String, String>> messages = List.of(
                    Map.of("role", "system", "content", systemMsg),
                    Map.of("role", "user", "content", userMsg));
            requestBody.put("messages", messages);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(baseUrl + "/chat/completions", entity, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> choices = (List<Map<String, Object>>) response.getBody().get("choices");
                if (choices != null && !choices.isEmpty()) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> messageObj = (Map<String, Object>) choices.get(0).get("message");
                    if (messageObj != null) {
                        String summaryJson = cleanJson((String) messageObj.get("content"));
                        // Validate it's actually JSON before returning
                        objectMapper.readTree(summaryJson);
                        return summaryJson;
                    }
                }
            }
        } catch (Exception e) {
            log.warn("Context summarization failed, proceeding without history summary: {}", e.getMessage());
        }

        // Fallback: build a minimal plain-text summary without a second API call
        // so the main mentor call still has useful context
        StringBuilder fallback = new StringBuilder();
        fallback.append("{\n");
        fallback.append("  \"originalProblem\": \"User is seeking guidance related to the selected Kural\",\n");
        fallback.append("  \"selectedKural\": ").append(kuralId).append(",\n");
        fallback.append("  \"currentStage\": \"Clarifying\",\n");
        fallback.append("  \"previousSummary\": [\"Conversation is ongoing\"],\n");
        fallback.append("  \"currentUserMessage\": \"").append(safeCurrentMessage.replace("\"", "'")).append("\"\n");
        fallback.append("}");
        return fallback.toString();
    }

    private Map<String, Object> callGroqApiForStructuredChat(String systemPrompt, String userMessage,
            List<Map<String, String>> history, Integer kuralNumber) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);
            headers.set("x-wait-for-model", "true");

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("model", model);

            List<Map<String, String>> messages = new ArrayList<>();
            messages.add(Map.of("role", "system", "content", systemPrompt));

            if (history != null) {
                for (Map<String, String> msg : history) {
                    if (msg != null && msg.get("role") != null && msg.get("content") != null) {
                        messages.add(Map.of("role", msg.get("role"), "content", msg.get("content")));
                    }
                }
            }

            messages.add(Map.of("role", "user", "content", userMessage != null ? userMessage : ""));

            requestBody.put("messages", messages);
            requestBody.put("temperature", 0.7);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(baseUrl + "/chat/completions", entity, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                List<Map<String, Object>> choices = (List<Map<String, Object>>) response.getBody().get("choices");
                if (choices != null && !choices.isEmpty()) {
                    Map<String, Object> messageObj = (Map<String, Object>) choices.get(0).get("message");
                    if (messageObj != null && messageObj.containsKey("content")) {
                        String jsonContent = (String) messageObj.get("content");

                        try {
                            JsonNode root = objectMapper.readTree(cleanJson(jsonContent));

                            String respText = null;
                            if (root.has("response") && !root.get("response").isNull()) respText = root.get("response").asText();
                            else if (root.has("mentorResponse") && !root.get("mentorResponse").isNull()) respText = root.get("mentorResponse").asText();
                            else if (root.has("reply") && !root.get("reply").isNull()) respText = root.get("reply").asText();
                            else if (root.has("text") && !root.get("text").isNull()) respText = root.get("text").asText();
                            else if (root.has("answer") && !root.get("answer").isNull()) respText = root.get("answer").asText();
                            else respText = jsonContent;

                            Map<String, Object> resultMap = new HashMap<>();
                            resultMap.put("response", respText);
                            return resultMap;
                        } catch (com.fasterxml.jackson.core.JsonProcessingException parseEx) {
                            log.error("JSON parsing error in callGroqApiForStructuredChat. Raw content: {}", jsonContent, parseEx);
                            // Fallback: If the LLM returned plain text instead of JSON, just use the plain
                            // text!
                            Map<String, Object> plainTextMap = new HashMap<>();
                            plainTextMap.put("response", jsonContent.replace("```json", "").replace("```", "").trim());
                            return plainTextMap;
                        } catch (Exception otherEx) {
                            log.error("Other error during JSON processing in callGroqApiForStructuredChat. Raw content: {}", jsonContent, otherEx);
                            Map<String, Object> errorMap = new HashMap<>();
                            errorMap.put("response", "An unexpected error occurred while processing the response.");
                            return errorMap;
                        }
                    } else {
                        log.warn("Groq API structured chat message content is null or missing for prompt. Response: {}", response.getBody());
                    }
                } else {
                    log.warn("Groq API structured chat choices are null or empty for prompt. Response: {}", response.getBody());
                }
            } else {
                log.warn("Groq API structured chat call failed or returned empty body. Status: {}, Body: {}", response.getStatusCode(), response.getBody());
            }
        } catch (Exception e) {
            log.error("Error communicating with Groq API for structured text response", e);
            Map<String, Object> errorMap = new HashMap<>();
            errorMap.put("response", "DEBUG ERROR: " + e.getMessage());
            return errorMap;
        }

        Map<String, Object> fallbackMap = new HashMap<>();
        fallbackMap.put("response", "The lamp flickers. I could not reach the ancient wisdom at this moment.");
        return fallbackMap;
    }

    // Languages that need the translate step. English, Tanglish, and Hinglish
    // are excluded: English needs no translation, and Tanglish/Hinglish are
    // transliteration styles best handled inline by the mentor prompt.
    private static final java.util.Set<String> TRANSLATE_LANGUAGES = java.util.Set.of(
            "Tamil", "Hindi", "Bengali", "Chinese", "Mandarin Chinese", "Japanese", "Korean",
            "Kannada", "Malayalam", "Telugu", "Marathi", "Danish", "Italian",
            "French", "German", "Urdu", "Swiss German",
            "Spanish", "Portuguese", "Brazilian", "Arabic", "Russian"
    );

    /**
     * Translates {@code englishText} into {@code targetLanguage}.
     * This is a focused single-task call — the LLM does nothing but translate,
     * so it follows the language instruction reliably regardless of context length.
     *
     * @return translated text, or {@code englishText} unchanged if translation fails.
     */
    public String translateToLanguage(String englishText, String targetLanguage) {
        if (englishText == null || englishText.isBlank()) return englishText;
        if (targetLanguage == null || targetLanguage.isBlank()) return englishText;

        String normLang = targetLanguage.trim();
        boolean isSupported = TRANSLATE_LANGUAGES.stream()
                .anyMatch(l -> l.equalsIgnoreCase(normLang));
        if (!isSupported) return englishText;

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);
            headers.set("x-wait-for-model", "true");

            String scriptHint = switch (normLang.toLowerCase()) {
                case "tamil"            -> " Use native Tamil script (தமிழ்).";
                case "hindi"            -> " Use Devanagari script (हिंदी).";
                case "bengali"          -> " Use native Bengali script (বাংলা).";
                case "kannada"          -> " Use native Kannada script (ಕನ್ನಡ).";
                case "malayalam"        -> " Use native Malayalam script (മലയാളം).";
                case "telugu"           -> " Use native Telugu script (తెలుగు).";
                case "marathi"          -> " Use Devanagari script for Marathi (मराठी).";
                case "danish"           -> " Use Danish (Dansk).";
                case "italian"          -> " Use Italian (Italiano).";
                case "korean"           -> " Use Hangul (한국어) exclusively.";
                case "chinese", "mandarin chinese", "mandarin" -> " Use Simplified Chinese characters (简体中文) exclusively.";
                case "japanese"         -> " Use natural Japanese writing (日本語) exclusively.";
                case "urdu"             -> " Use Perso-Arabic Urdu script (اردو).";
                case "swiss german"     -> " Use natural Schweizerdeutsch, not standard German.";
                case "arabic"           -> " Use Arabic script (العربية).";
                case "russian"          -> " Use Cyrillic script (русский).";
                case "french"           -> " Use French (Français).";
                case "german"           -> " Use German (Deutsch).";
                case "spanish"          -> " Use Spanish (Español).";
                case "portuguese", "brazilian" -> " Use Portuguese (Português).";
                default                 -> "";
            };

            String systemMsg = "You are a professional translator. Translate the user's text into "
                    + normLang + " accurately." + scriptHint
                    + " Preserve the tone and meaning exactly. Return ONLY the translated text — no explanations, no original text, no JSON.";

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("model", model);
            requestBody.put("temperature", 0.2); // low temperature for accurate translation
            requestBody.put("messages", List.of(
                    Map.of("role", "system", "content", systemMsg),
                    Map.of("role", "user", "content", englishText)
            ));

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(baseUrl + "/chat/completions", entity, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> choices = (List<Map<String, Object>>) response.getBody().get("choices");
                if (choices != null && !choices.isEmpty()) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> msg = (Map<String, Object>) choices.get(0).get("message");
                    if (msg != null && msg.containsKey("content")) {
                        String translated = ((String) msg.get("content")).trim();
                        if (!translated.isBlank()) {
                            log.info("Translation to {} complete ({} chars).", targetLanguage, translated.length());
                            return translated;
                        }
                    }
                }
            }
        } catch (Exception e) {
            log.warn("Translation to {} failed, returning English text: {}", targetLanguage, e.getMessage());
        }
        return englishText; // safe fallback — English is better than silence
    }

    public String generateResponse(String prompt) {
        return callGroqApi(prompt);
    }

    public String analyzeQuery(String prompt) {
        return callGroqApi(prompt);
    }

    // Matches: "response": "...anything including escaped quotes..."
    // Used as a last-resort fallback when Jackson can't parse the full JSON.
    private static final Pattern RESPONSE_KEY_PATTERN =
            Pattern.compile("\"response\"\\s*:\\s*\"((?:[^\"\\\\]|\\\\.)*)\"", Pattern.DOTALL);

    // Matches the simpleMeaning field from the same JSON response.
    private static final Pattern SIMPLE_MEANING_PATTERN =
            Pattern.compile("\"simpleMeaning\"\\s*:\\s*\"((?:[^\"\\\\]|\\\\.)*)\"", Pattern.DOTALL);

    /** Stores the last simpleMeaning extracted alongside a generateFromPrompt() call. */
    private final ThreadLocal<String> lastSimpleMeaning = new ThreadLocal<>();

    /** Returns the simpleMeaning extracted by the most recent generateFromPrompt() call on this thread. */
    public String getLastSimpleMeaning() {
        return lastSimpleMeaning.get();
    }

    public String generateFromPrompt(String prompt) {
        String jsonResponse = callGroqApi(prompt);
        lastSimpleMeaning.set(null);
        try {
            JsonNode root = objectMapper.readTree(jsonResponse);
            if (root.has("simpleMeaning")) {
                lastSimpleMeaning.set(root.get("simpleMeaning").asText());
            }
            if (root.has("response")) {
                return root.get("response").asText();
            } else if (root.has("message")) {
                return root.get("message").asText();
            } else if (root.has("content")) {
                return root.get("content").asText();
            } else if (root.has("mentorResponse")) {
                return root.get("mentorResponse").asText();
            } else if (root.has("error")) {
                return root.get("error").asText();
            } else if (root.has("reflection")) {
                String reflection = root.get("reflection").asText();
                if (root.has("question")) {
                    reflection += "\n\n" + root.get("question").asText();
                }
                return reflection;
            } else if (root.isEmpty()) {
                return "The lamp flickers. I could not reach the ancient wisdom at this moment. Please reflect further on this situation.";
            }

            // Fallback for valid JSON but unknown schema — collect all text fields
            StringBuilder sb = new StringBuilder();
            root.fields().forEachRemaining(entry -> {
                if (entry.getValue().isTextual()) {
                    sb.append(entry.getValue().asText()).append("\n\n");
                }
            });
            if (sb.length() > 0) return sb.toString().trim();

            return "The lamp is quiet. Unable to generate a reflection.";

        } catch (Exception e) {
            log.warn("Jackson failed to parse Groq response — trying regex extraction. Raw: {}", jsonResponse);

            // The LLM returned something like { "response": "text with 'unescaped' chars" }
            // that Jackson rejects. Extract the value with a regex before giving up.
            if (jsonResponse != null) {
                Matcher sm = SIMPLE_MEANING_PATTERN.matcher(jsonResponse);
                if (sm.find()) {
                    lastSimpleMeaning.set(sm.group(1).replace("\\n", "\n").replace("\\\"", "\"").replace("\\\\", "\\").trim());
                }

                Matcher m = RESPONSE_KEY_PATTERN.matcher(jsonResponse);
                if (m.find()) {
                    // Unescape JSON escape sequences in the extracted value
                    return m.group(1)
                            .replace("\\n", "\n")
                            .replace("\\t", "\t")
                            .replace("\\\"", "\"")
                            .replace("\\\\", "\\")
                            .trim();
                }

                // No "response" key � check if the whole thing is usable plain text
                // (i.e. the LLM ignored the JSON instruction and returned prose)
                String stripped = jsonResponse.trim();
                // Only return as plain text if it doesn't look like a broken JSON wrapper
                if (!stripped.startsWith("{") && !stripped.isEmpty() && !stripped.equals("{}")) {
                    return stripped;
                }
            }
        }
        return "Unable to generate reflection. Please try again.";
    }

}
