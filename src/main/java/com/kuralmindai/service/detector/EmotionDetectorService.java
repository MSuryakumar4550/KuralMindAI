package com.kuralmindai.service.detector;

import org.springframework.stereotype.Service;

import com.kuralmindai.service.model.Emotion;

import java.util.List;

@Service
public class EmotionDetectorService {

    private static final List<String> SAD = List.of(
            "sad",
            "cry",
            "hurt",
            "pain",
            "empty",
            "broken",
            "depressed",
            "lost",
            "hopeless",
            "heartbroken");

    private static final List<String> ANGRY = List.of(
            "angry",
            "rage",
            "furious",
            "hate",
            "annoyed",
            "mad",
            "frustrated");

    private static final List<String> FEAR = List.of(
            "fear",
            "afraid",
            "scared",
            "terrified",
            "panic");

    private static final List<String> ANXIETY = List.of(
            "anxiety",
            "anxious",
            "stress",
            "pressure",
            "worried",
            "overthinking",
            "nervous");

    private static final List<String> CONFUSED = List.of(
            "confused",
            "don't know",
            "dont know",
            "which",
            "career",
            "choice",
            "decision",
            "what should",
            "what next",
            "lost");

    private static final List<String> GUILTY = List.of(
            "guilt",
            "guilty",
            "regret",
            "sorry",
            "mistake");

    private static final List<String> LONELY = List.of(
            "alone",
            "lonely",
            "ignored",
            "nobody",
            "isolated");

    private static final List<String> HAPPY = List.of(
            "happy",
            "great",
            "awesome",
            "excited",
            "wonderful",
            "success");

    private static final List<String> HOPEFUL = List.of(
            "hope",
            "dream",
            "future",
            "improve",
            "better",
            "change");

    public Emotion detect(String query) {

        if (query == null) {

            return Emotion.NEUTRAL;

        }

        query = query.toLowerCase();

        if (match(query, SAD))
            return Emotion.SAD;

        if (match(query, ANGRY))
            return Emotion.ANGRY;

        if (match(query, FEAR))
            return Emotion.FEAR;

        if (match(query, ANXIETY))
            return Emotion.ANXIOUS;

        if (match(query, CONFUSED))
            return Emotion.CONFUSED;

        if (match(query, GUILTY))
            return Emotion.GUILTY;

        if (match(query, LONELY))
            return Emotion.LONELY;

        if (match(query, HAPPY))
            return Emotion.HAPPY;

        if (match(query, HOPEFUL))
            return Emotion.HOPEFUL;

        if (query.contains("?"))
            return Emotion.CURIOUS;

        return Emotion.NEUTRAL;

    }

    private boolean match(String query, List<String> list) {

        return list.stream().anyMatch(query::contains);

    }

}