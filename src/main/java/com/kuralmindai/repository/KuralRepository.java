package com.kuralmindai.repository;

import com.kuralmindai.entity.Kural;
import java.util.List;
import java.util.Optional;

public interface KuralRepository {
    List<Kural> getAllKurals();
    Optional<Kural> getByNumber(int number);
}
