package com.kuralmindai.dto;

import lombok.Builder;
import lombok.Data;

public class ChatResponse {
    private Integer kuralNumber;
    private String chapter;
    private String chapterEnglish;
    private String tamilLine1;
    private String tamilLine2;
    private String translation;
    private String explanation;
    private String simpleMeaning;
    private String simpleMeaningTamil;
    private String aiResponse;

    public ChatResponse() {}

    public ChatResponse(Integer kuralNumber, String chapter, String chapterEnglish, String tamilLine1, String tamilLine2, String translation, String explanation, String simpleMeaning, String simpleMeaningTamil, String aiResponse) {
        this.kuralNumber = kuralNumber;
        this.chapter = chapter;
        this.chapterEnglish = chapterEnglish;
        this.tamilLine1 = tamilLine1;
        this.tamilLine2 = tamilLine2;
        this.translation = translation;
        this.explanation = explanation;
        this.simpleMeaning = simpleMeaning;
        this.simpleMeaningTamil = simpleMeaningTamil;
        this.aiResponse = aiResponse;
    }

    public static ChatResponseBuilder builder() {
        return new ChatResponseBuilder();
    }

    public Integer getKuralNumber() { return kuralNumber; }
    public void setKuralNumber(Integer kuralNumber) { this.kuralNumber = kuralNumber; }
    public String getChapter() { return chapter; }
    public void setChapter(String chapter) { this.chapter = chapter; }
    public String getChapterEnglish() { return chapterEnglish; }
    public void setChapterEnglish(String chapterEnglish) { this.chapterEnglish = chapterEnglish; }
    public String getTamilLine1() { return tamilLine1; }
    public void setTamilLine1(String tamilLine1) { this.tamilLine1 = tamilLine1; }
    public String getTamilLine2() { return tamilLine2; }
    public void setTamilLine2(String tamilLine2) { this.tamilLine2 = tamilLine2; }
    public String getTranslation() { return translation; }
    public void setTranslation(String translation) { this.translation = translation; }
    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }
    public String getSimpleMeaning() { return simpleMeaning; }
    public void setSimpleMeaning(String simpleMeaning) { this.simpleMeaning = simpleMeaning; }
    public String getSimpleMeaningTamil() { return simpleMeaningTamil; }
    public void setSimpleMeaningTamil(String simpleMeaningTamil) { this.simpleMeaningTamil = simpleMeaningTamil; }
    public String getAiResponse() { return aiResponse; }
    public void setAiResponse(String aiResponse) { this.aiResponse = aiResponse; }

    public static class ChatResponseBuilder {
        private Integer kuralNumber;
        private String chapter;
        private String chapterEnglish;
        private String tamilLine1;
        private String tamilLine2;
        private String translation;
        private String explanation;
        private String simpleMeaning;
        private String simpleMeaningTamil;
        private String aiResponse;

        public ChatResponseBuilder kuralNumber(Integer kuralNumber) { this.kuralNumber = kuralNumber; return this; }
        public ChatResponseBuilder chapter(String chapter) { this.chapter = chapter; return this; }
        public ChatResponseBuilder chapterEnglish(String chapterEnglish) { this.chapterEnglish = chapterEnglish; return this; }
        public ChatResponseBuilder tamilLine1(String tamilLine1) { this.tamilLine1 = tamilLine1; return this; }
        public ChatResponseBuilder tamilLine2(String tamilLine2) { this.tamilLine2 = tamilLine2; return this; }
        public ChatResponseBuilder translation(String translation) { this.translation = translation; return this; }
        public ChatResponseBuilder explanation(String explanation) { this.explanation = explanation; return this; }
        public ChatResponseBuilder simpleMeaning(String simpleMeaning) { this.simpleMeaning = simpleMeaning; return this; }
        public ChatResponseBuilder simpleMeaningTamil(String simpleMeaningTamil) { this.simpleMeaningTamil = simpleMeaningTamil; return this; }
        public ChatResponseBuilder aiResponse(String aiResponse) { this.aiResponse = aiResponse; return this; }
        public ChatResponse build() {
            return new ChatResponse(kuralNumber, chapter, chapterEnglish, tamilLine1, tamilLine2, translation, explanation, simpleMeaning, simpleMeaningTamil, aiResponse);
        }
    }
}
