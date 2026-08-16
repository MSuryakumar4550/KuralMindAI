package com.kuralmindai.service;

import java.util.List;
import java.util.Map;

public interface SynonymService {
    /**
     * Expands a list of tokens to include their synonyms.
     * Returns a map where the key is the token (either original or synonym)
     * and the value is a boolean indicating if it is an exact original token (true) or a synonym (false).
     */
    Map<String, Boolean> expand(List<String> tokens);
}
