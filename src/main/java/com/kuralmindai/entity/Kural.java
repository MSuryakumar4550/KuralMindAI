package com.kuralmindai.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Table(name = "kurals")
@Getter
@Setter
@NoArgsConstructor
public class Kural {

    @Id
    @JsonProperty("Number")
    @Column(name = "id", nullable = false, updatable = false)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "chapter_id")
    private Chapter chapter;

    @JsonProperty("Line1")
    @Column(name = "line_1", nullable = false, length = 255)
    private String line1;

    @JsonProperty("Line2")
    @Column(name = "line_2", nullable = false, length = 255)
    private String line2;

    @JsonProperty("Translation")
    @Column(name = "translation_english", nullable = false, columnDefinition = "TEXT")
    private String translationEnglish;

    @Column(name = "explanation_tamil", columnDefinition = "TEXT")
    private String explanationTamil;

    @JsonProperty("explanation")
    @Column(name = "explanation_english", columnDefinition = "TEXT")
    private String explanationEnglish;

    // JSON and Search only fields
    @Transient
    private String mv;
    @Transient
    private String sp;
    @Transient
    private String mk;
    @Transient
    private String couplet;
    @Transient
    private String transliteration1;
    @Transient
    private String transliteration2;
    @Transient
    private String simpleMeaning;

    @Transient
    @com.fasterxml.jackson.annotation.JsonInclude(com.fasterxml.jackson.annotation.JsonInclude.Include.NON_NULL)
    private Double matchScore;

    @Transient
    @com.fasterxml.jackson.annotation.JsonInclude(com.fasterxml.jackson.annotation.JsonInclude.Include.NON_EMPTY)
    private java.util.List<String> matchedKeywords;

    @Transient
    @com.fasterxml.jackson.annotation.JsonInclude(com.fasterxml.jackson.annotation.JsonInclude.Include.NON_EMPTY)
    private java.util.List<String> matchedFields;

    public Kural(Kural other) {
        this.id = other.id;
        this.chapter = other.chapter;
        this.line1 = other.line1;
        this.line2 = other.line2;
        this.translationEnglish = other.translationEnglish;
        this.explanationTamil = other.explanationTamil;
        this.explanationEnglish = other.explanationEnglish;
        this.mv = other.mv;
        this.sp = other.sp;
        this.mk = other.mk;
        this.couplet = other.couplet;
        this.transliteration1 = other.transliteration1;
        this.transliteration2 = other.transliteration2;
        this.simpleMeaning = other.simpleMeaning;
    }
}
