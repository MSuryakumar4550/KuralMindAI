package com.kuralmindai.service.security;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Slf4j
@Service
public class GuestRateLimiterService {

    public static final int MAX_GUEST_WISDOM_LIMIT = 7;
    public static final int MAX_GUEST_CHAT_LIMIT = 3;

    // Track wisdom searches by client IP address
    private final Map<String, AtomicInteger> guestWisdomCounts = new ConcurrentHashMap<>();

    // Track chat follow-up questions by client IP address
    private final Map<String, AtomicInteger> guestChatCounts = new ConcurrentHashMap<>();

    /**
     * Checks and increments guest Wisdom search count.
     * @return true if within limit (<= 7), false if limit exceeded.
     */
    public boolean tryAcquireWisdom(String ipAddress) {
        if (ipAddress == null || ipAddress.isBlank()) {
            ipAddress = "anonymous_guest";
        }
        AtomicInteger counter = guestWisdomCounts.computeIfAbsent(ipAddress, k -> new AtomicInteger(0));
        int currentCount = counter.incrementAndGet();
        if (currentCount > MAX_GUEST_WISDOM_LIMIT) {
            log.warn("Guest IP {} exceeded wisdom search limit ({}/{})", ipAddress, currentCount, MAX_GUEST_WISDOM_LIMIT);
            return false;
        }
        log.info("Guest IP {} wisdom search count: {}/{}", ipAddress, currentCount, MAX_GUEST_WISDOM_LIMIT);
        return true;
    }

    /**
     * Checks and increments guest Chat follow-up count.
     * @return true if within limit (<= 3), false if limit exceeded.
     */
    public boolean tryAcquireChat(String ipAddress) {
        if (ipAddress == null || ipAddress.isBlank()) {
            ipAddress = "anonymous_guest";
        }
        AtomicInteger counter = guestChatCounts.computeIfAbsent(ipAddress, k -> new AtomicInteger(0));
        int currentCount = counter.incrementAndGet();
        if (currentCount > MAX_GUEST_CHAT_LIMIT) {
            log.warn("Guest IP {} exceeded chat follow-up limit ({}/{})", ipAddress, currentCount, MAX_GUEST_CHAT_LIMIT);
            return false;
        }
        log.info("Guest IP {} chat follow-up count: {}/{}", ipAddress, currentCount, MAX_GUEST_CHAT_LIMIT);
        return true;
    }

    public int getRemainingWisdom(String ipAddress) {
        if (ipAddress == null) return MAX_GUEST_WISDOM_LIMIT;
        AtomicInteger counter = guestWisdomCounts.get(ipAddress);
        int used = (counter != null) ? counter.get() : 0;
        return Math.max(0, MAX_GUEST_WISDOM_LIMIT - used);
    }

    public int getRemainingChat(String ipAddress) {
        if (ipAddress == null) return MAX_GUEST_CHAT_LIMIT;
        AtomicInteger counter = guestChatCounts.get(ipAddress);
        int used = (counter != null) ? counter.get() : 0;
        return Math.max(0, MAX_GUEST_CHAT_LIMIT - used);
    }
}
