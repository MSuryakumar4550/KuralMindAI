package com.kuralmindai.controller;

import com.kuralmindai.service.SpeechService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/speech")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class SpeechController {

    private final SpeechService speechService;

    @PostMapping("/transcribe")
    public ResponseEntity<Map<String, String>> transcribe(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "lang", defaultValue = "English") String lang) {

        try {
            log.info("Received audio transcription request. File: {}, Lang: {}", file.getOriginalFilename(), lang);
            String transcript = speechService.transcribe(file, lang);
            return ResponseEntity.ok(Map.of("transcript", transcript));
        } catch (Exception e) {
            log.error("Speech transcription error", e);
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }
}
