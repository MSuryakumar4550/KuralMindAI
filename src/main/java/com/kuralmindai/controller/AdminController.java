package com.kuralmindai.controller;

import com.kuralmindai.service.admin.SimpleMeaningGeneratorService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final SimpleMeaningGeneratorService generatorService;

    /**
     * POST /api/admin/generate-simple-meanings
     *
     * Runs the one-time generation of simple English meanings for all 1330 Kurals.
     * Already-generated Kurals are skipped, so this is safe to call multiple times
     * (e.g. to resume after an interruption).
     *
     * This call blocks until all Kurals are processed (roughly 45 min for 1330 Kurals
     * at 2-second intervals to respect Groq's free-tier rate limit).
     * Run it once, then restart the backend so the new values load into memory.
     */
    @PostMapping("/generate-simple-meanings")
    public Map<String, Object> generateSimpleMeanings() {
        return generatorService.generateAndPersist();
    }

    /**
     * GET /api/admin/simple-meanings-progress
     * Returns how many Kurals currently have a simple meaning in memory.
     */
    @GetMapping("/simple-meanings-progress")
    public Map<String, Object> progress() {
        return generatorService.getProgress();
    }
}
