package com.kuralmindai.repository;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kuralmindai.entity.Kural;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Repository;

import java.io.InputStream;
import java.util.*;

@Repository
@RequiredArgsConstructor
@Slf4j
public class JsonKuralRepository implements KuralRepository {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final Map<Integer, Kural> kuralMap = new HashMap<>();
    private final List<Kural> kuralList = new ArrayList<>();

    @PostConstruct
    public void init() {
        try {
            ClassPathResource resource = new ClassPathResource("thirukkural.json");
            try (InputStream is = resource.getInputStream()) {
                JsonNode rootNode = objectMapper.readTree(is);
                JsonNode kuralArrayNode = rootNode.get("kural");
                List<Kural> kurals = objectMapper.convertValue(kuralArrayNode, new TypeReference<List<Kural>>() {});
                
                for (Kural kural : kurals) {
                    kuralMap.put(kural.getId(), kural);
                    kuralList.add(kural);
                }
                log.info("Successfully loaded {} kurals from thirukkural.json", kuralList.size());
            }
        } catch (Exception e) {
            log.error("Failed to load thirukkural.json. Ensure it is placed in src/main/resources/", e);
        }
    }

    @Override
    public List<Kural> getAllKurals() {
        return Collections.unmodifiableList(kuralList);
    }

    @Override
    public Optional<Kural> getByNumber(int number) {
        return Optional.ofNullable(kuralMap.get(number));
    }
}
