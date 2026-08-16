package com.kuralmindai.service.detector;

import org.springframework.stereotype.Service;

import com.kuralmindai.service.model.Intent;

import java.util.List;

@Service
public class IntentDetectorService {

    private static final List<String> EXPLANATION = List.of(
            "why",
            "explain",
            "meaning",
            "understand",
            "simpler",
            "what does");

    private static final List<String> ACTION = List.of(
            "what should i do",
            "what now",
            "next",
            "how",
            "apply",
            "handle");

    private static final List<String> DECISION = List.of(
            "should i",
            "choose",
            "leave",
            "stay",
            "quit",
            "forgive",
            "continue");

    private static final List<String> COMFORT = List.of(
            "sad",
            "cry",
            "alone",
            "empty",
            "hurt",
            "broken",
            "fear",
            "anxiety",
            "depressed");

    private static final List<String> GRATITUDE = List.of(
            "thank",
            "thanks",
            "thank you");

    private static final List<String> GREETING = List.of(
            "hi",
            "hello",
            "hey");

    public Intent detect(String query) {

        if (query == null) {

            return Intent.UNKNOWN;

        }

        query = query.toLowerCase();

        if (matches(query, GREETING))
            return Intent.GREETING;

        if (matches(query, GRATITUDE))
            return Intent.GRATITUDE;

        if (matches(query, DECISION))
            return Intent.SEEK_DECISION;

        if (matches(query, ACTION))
            return Intent.SEEK_ACTION;

        if (matches(query, EXPLANATION))
            return Intent.SEEK_EXPLANATION;

        if (matches(query, COMFORT))
            return Intent.SEEK_COMFORT;

        if (query.length() < 20)
            return Intent.FOLLOW_UP;

        return Intent.SEEK_GUIDANCE;

    }

    private boolean matches(String query, List<String> patterns) {

        return patterns.stream().anyMatch(query::contains);

    }

}