package com.kuralmindai.service.embedding;

import com.kuralmindai.entity.Kural;
import com.kuralmindai.repository.KuralRepository;
import com.kuralmindai.service.embedding.LocalEmbeddingService;
import com.kuralmindai.service.embedding.store.EmbeddingStore;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class EmbeddingInitializer {

    private final KuralRepository repository;
    private final LocalEmbeddingService embeddingService;
    private final EmbeddingStore embeddingStore;

    /*
     * @PostConstruct
     * public void initialize() {
     * 
     * log.info("Starting embedding generation...");
     * 
     * for (Kural kural : repository.getAllKurals()) {
     * 
     * try {
     * 
     * String text = buildText(kural);
     * 
     * float[] embedding = embeddingService.embed(text);
     * 
     * embeddingStore.put(kural.getId(), embedding);
     * 
     * } catch (Exception e) {
     * 
     * String text = buildText(kural);
     * 
     * log.error(
     * "Failed for Kural {} Length={} Characters",
     * kural.getId(),
     * text.length());
     * 
     * log.error("Text:\n{}", text);
     * 
     * log.error("Exception", e);
     * 
     * }
     * }
     * 
     * log.info("Generated {} embeddings.", embeddingStore.size());
     * }
     */

    private String buildText(Kural kural) {

        StringBuilder sb = new StringBuilder();

        if (kural.getTranslationEnglish() != null)
            sb.append(kural.getTranslationEnglish()).append(" ");

        if (kural.getExplanationEnglish() != null)
            sb.append(kural.getExplanationEnglish()).append(" ");

        if (kural.getMv() != null)
            sb.append(kural.getMv()).append(" ");

        if (kural.getSp() != null)
            sb.append(kural.getSp()).append(" ");

        if (kural.getMk() != null)
            sb.append(kural.getMk());

        return sb.toString().trim();
    }
}