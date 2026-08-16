package com.kuralmindai.service;

import com.kuralmindai.entity.Kural;
import java.util.List;

public interface KuralSearchService {
    List<Kural> search(String query);
}
