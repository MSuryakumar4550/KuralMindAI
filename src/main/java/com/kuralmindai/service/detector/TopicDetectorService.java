package com.kuralmindai.service.detector;

import org.springframework.stereotype.Service;

import com.kuralmindai.service.model.Topic;

import java.util.List;

@Service
public class TopicDetectorService {

    private static final List<String> CAREER = List.of(
            "career",
            "job",
            "future",
            "work",
            "profession",
            "internship",
            "placement",
            "promotion"
    );

    private static final List<String> STUDY = List.of(
            "study",
            "exam",
            "college",
            "school",
            "learning",
            "marks",
            "cgpa",
            "education"
    );

    private static final List<String> FRIENDSHIP = List.of(
            "friend",
            "friendship",
            "best friend",
            "trust",
            "betray",
            "companion"
    );

    private static final List<String> FAMILY = List.of(
            "father",
            "mother",
            "parents",
            "family",
            "brother",
            "sister",
            "home"
    );

    private static final List<String> LOVE = List.of(
            "love",
            "relationship",
            "girlfriend",
            "boyfriend",
            "partner",
            "marriage"
    );

    private static final List<String> MONEY = List.of(
            "money",
            "salary",
            "wealth",
            "finance",
            "income",
            "rich"
    );

    private static final List<String> SUCCESS = List.of(
            "success",
            "achievement",
            "goal",
            "win"
    );

    private static final List<String> FAILURE = List.of(
            "fail",
            "failure",
            "lose",
            "mistake"
    );

    private static final List<String> MENTAL = List.of(
            "anxiety",
            "stress",
            "depression",
            "mental",
            "empty",
            "overthinking"
    );

    private static final List<String> ANGER = List.of(
            "anger",
            "angry",
            "hate",
            "rage"
    );

    private static final List<String> FEAR = List.of(
            "fear",
            "afraid",
            "panic",
            "scared"
    );

    private static final List<String> PURPOSE = List.of(
            "purpose",
            "meaning",
            "life",
            "exist",
            "why"
    );

    private static final List<String> DISCIPLINE = List.of(
            "discipline",
            "habit",
            "procrastination",
            "lazy",
            "focus"
    );

    private static final List<String> LEADERSHIP = List.of(
            "leader",
            "team",
            "management",
            "leadership"
    );

    private static final List<String> MORALITY = List.of(
            "truth",
            "lie",
            "forgive",
            "justice",
            "ethics"
    );

    private static final List<String> GRATITUDE = List.of(
            "thank",
            "gratitude",
            "grateful"
    );

    public Topic detect(String query){

        if(query==null){

            return Topic.UNKNOWN;

        }

        query=query.toLowerCase();

        if(match(query,CAREER)) return Topic.CAREER;

        if(match(query,STUDY)) return Topic.STUDY;

        if(match(query,FRIENDSHIP)) return Topic.FRIENDSHIP;

        if(match(query,FAMILY)) return Topic.FAMILY;

        if(match(query,LOVE)) return Topic.LOVE;

        if(match(query,MONEY)) return Topic.MONEY;

        if(match(query,SUCCESS)) return Topic.SUCCESS;

        if(match(query,FAILURE)) return Topic.FAILURE;

        if(match(query,MENTAL)) return Topic.MENTAL_HEALTH;

        if(match(query,ANGER)) return Topic.ANGER;

        if(match(query,FEAR)) return Topic.FEAR;

        if(match(query,PURPOSE)) return Topic.PURPOSE;

        if(match(query,DISCIPLINE)) return Topic.SELF_DISCIPLINE;

        if(match(query,LEADERSHIP)) return Topic.LEADERSHIP;

        if(match(query,MORALITY)) return Topic.MORALITY;

        if(match(query,GRATITUDE)) return Topic.GRATITUDE;

        return Topic.UNKNOWN;

    }

    private boolean match(String query,List<String> list){

        return list.stream().anyMatch(query::contains);

    }

}