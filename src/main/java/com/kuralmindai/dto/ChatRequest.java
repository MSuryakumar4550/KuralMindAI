package com.kuralmindai.dto;

import lombok.Data;

@Data
public class ChatRequest {
    private String message;
    private Integer kuralNumber;
}
