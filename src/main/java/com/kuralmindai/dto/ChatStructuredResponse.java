package com.kuralmindai.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ChatStructuredResponse {
    private int selectedKuralNumber;
    private String selectedKuralReason;
    private String ancientWisdom;
    private String modernInterpretation;
    private String todayAction;
    private String reflectionQuestion;
    private String closingMessage;
}
