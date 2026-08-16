package com.kuralmindai.service.embedding;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.util.concurrent.atomic.AtomicBoolean;

@Component
@RequiredArgsConstructor
@Slf4j
public class EmbeddingLoader {

    private final EmbeddingCache embeddingCache;
    private final AtomicBoolean loaded = new AtomicBoolean(false);

    public void ensureEmbeddingsLoaded() {
        if (loaded.get()) {
            return;
        }

        synchronized (loaded) {
            if (loaded.get()) {
                return;
            }

            long loadStartedAt = System.nanoTime();
            try (InputStream input =
                         new ClassPathResource("kural-embeddings.json").getInputStream()) {

                JsonNode root = new ObjectMapper().readTree(input);
                JsonNode embeddings = root.path("embeddings");

                if (!embeddings.isArray() || embeddings.size() == 0) {
                    throw new IllegalStateException(
                            "kural-embeddings.json contains no embeddings.");
                }

                for (JsonNode entry : embeddings) {
                    int kuralId = entry.path("kuralId").asInt();
                    JsonNode values = entry.path("vector");

                    if (kuralId <= 0 || !values.isArray() || values.size() == 0) {
                        throw new IllegalStateException(
                                "kural-embeddings.json contains an invalid entry.");
                    }

                    float[] vector = new float[values.size()];

                    for (int i = 0; i < values.size(); i++) {
                        vector[i] = (float) values.get(i).asDouble();
                    }

                    embeddingCache.put(kuralId, vector);
                }

                loaded.set(true);

                log.info(
                        "PERF | embedding JSON load | vectors={} | durationMs={}",
                        embeddingCache.size(),
                        (System.nanoTime() - loadStartedAt) / 1_000_000
                );

            } catch (Exception exception) {
                throw new IllegalStateException(
                        "Could not load saved Kural embeddings.",
                        exception
                );
            }
        }
    }
}
