package com.kuralmindai.dto;

public record AuthResponse(
    String token,
    UserInfo user
) {
    public record UserInfo(
        String id,
        String name,
        String email,
        String tier,
        int dailyLimit,
        int queriesUsedToday
    ) {}
}
