package com.kuralmindai.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@Service
@Slf4j
public class SpeechService {

    @Value("${app.groq.api-key}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    // Map KuralMind UI languages to Whisper ISO-639-1 language codes
    private String mapLanguageToIsoCode(String lang) {
        if (lang == null) return null;
        return switch (lang.trim().toLowerCase()) {
            case "tamil" -> "ta";
            case "hindi" -> "hi";
            case "bengali" -> "bn";
            case "kannada" -> "kn";
            case "malayalam" -> "ml";
            case "telugu" -> "te";
            case "marathi" -> "mr";
            case "chinese", "mandarin chinese" -> "zh";
            case "japanese" -> "ja";
            case "korean" -> "ko";
            case "danish" -> "da";
            case "italian" -> "it";
            case "french" -> "fr";
            case "german", "swiss german" -> "de";
            case "urdu" -> "ur";
            case "spanish" -> "es";
            case "portuguese", "brazilian" -> "pt";
            case "arabic" -> "ar";
            case "russian" -> "ru";
            case "tanglish", "hinglish", "english" -> "en";
            default -> null;
        };
    }

    public String transcribe(MultipartFile file, String lang) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Audio file is empty");
        }

        try {
            String originalFilename = file.getOriginalFilename();
            if (originalFilename == null || originalFilename.isBlank()) {
                originalFilename = "audio.webm";
            }

            final String filename = originalFilename;
            byte[] bytes = file.getBytes();

            ByteArrayResource fileResource = new ByteArrayResource(bytes) {
                @Override
                public String getFilename() {
                    return filename;
                }
            };

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);
            headers.setBearerAuth(apiKey);

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", fileResource);
            body.add("model", "whisper-large-v3");

            String isoLang = mapLanguageToIsoCode(lang);
            if (isoLang != null) {
                body.add("language", isoLang);
            }

            // Prompt hint to guide Whisper on Tanglish / Hinglish / code-switching if applicable
            if ("tanglish".equalsIgnoreCase(lang)) {
                body.add("prompt", "Transcribe speech spoken in Tanglish (Tamil written in English script or mixed Tamil & English).");
            } else if ("hinglish".equalsIgnoreCase(lang)) {
                body.add("prompt", "Transcribe speech spoken in Hinglish (Hindi written in English script or mixed Hindi & English).");
            }

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

            String groqUrl = "https://api.groq.com/openai/v1/audio/transcriptions";
            log.info("Sending STT transcription request to Groq Whisper for file: {}, size: {} bytes, lang: {}",
                    filename, bytes.length, lang);

            ResponseEntity<String> response = restTemplate.postForEntity(groqUrl, requestEntity, String.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                JsonNode root = objectMapper.readTree(response.getBody());
                if (root.has("text")) {
                    String transcript = root.get("text").asText().trim();
                    log.info("Groq Whisper STT successful. Transcript length: {} chars", transcript.length());
                    return transcript;
                }
            }

            log.warn("Groq Whisper API returned non-200 or missing text. Status: {}, Body: {}",
                    response.getStatusCode(), response.getBody());
            return "";
        } catch (Exception e) {
            log.error("Error during Speech-To-Text transcription via Groq Whisper", e);
            throw new RuntimeException("Speech transcription failed: " + e.getMessage(), e);
        }
    }
}
