package com.kuralmindai.service.auth;

import com.kuralmindai.entity.RateLimit;
import com.kuralmindai.entity.User;
import com.kuralmindai.repository.RateLimitRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
@Slf4j
public class RateLimitService {

    // Limits per day
    public static final int GUEST_DAILY_LIMIT    = 10;
    public static final int FREE_DAILY_LIMIT     = 50;
    public static final int PREMIUM_DAILY_LIMIT  = Integer.MAX_VALUE; // unlimited

    private final RateLimitRepository rateLimitRepository;

    /** Returns the daily query limit for a registered user. */
    public int dailyLimit(User user) {
        return switch (user.getTier()) {
            case FREE    -> FREE_DAILY_LIMIT;
            case PREMIUM -> PREMIUM_DAILY_LIMIT;
        };
    }

    /** How many queries this user has made today. */
    public int getUsedToday(User user) {
        return rateLimitRepository
                .findByUserIdAndQueryDate(user.getId(), LocalDate.now())
                .map(RateLimit::getQueryCount)
                .orElse(0);
    }

    /** How many queries this IP has made today (guest path). */
    public int getUsedTodayByIp(String ip) {
        return rateLimitRepository
                .findByIpAddressAndQueryDate(ip, LocalDate.now())
                .map(RateLimit::getQueryCount)
                .orElse(0);
    }

    /**
     * Checks whether the caller is allowed to make one more query.
     * Returns a {@link RateLimitResult} indicating allowed/denied + remaining count.
     *
     * @param user null for guests
     * @param ip   client IP (used only when user is null)
     */
    public RateLimitResult check(User user, String ip) {
        if (user != null) {
            int limit = dailyLimit(user);
            if (limit == Integer.MAX_VALUE) return RateLimitResult.allowed(limit, 0);
            int used = getUsedToday(user);
            int remaining = Math.max(0, limit - used);
            return remaining > 0
                    ? RateLimitResult.allowed(limit, remaining)
                    : RateLimitResult.denied(limit);
        }

        // Guest
        int used = getUsedTodayByIp(ip);
        int remaining = Math.max(0, GUEST_DAILY_LIMIT - used);
        return remaining > 0
                ? RateLimitResult.allowed(GUEST_DAILY_LIMIT, remaining)
                : RateLimitResult.denied(GUEST_DAILY_LIMIT);
    }

    /**
     * Increments the query counter for today.
     * Call this AFTER a successful AI response is generated.
     *
     * @param user null for guests
     * @param ip   client IP (used only when user is null)
     */
    @Transactional
    public void increment(User user, String ip) {
        if (user != null) {
            RateLimit row = rateLimitRepository
                    .findByUserIdAndQueryDate(user.getId(), LocalDate.now())
                    .orElseGet(() -> {
                        RateLimit r = new RateLimit();
                        r.setUserId(user.getId());
                        r.setQueryDate(LocalDate.now());
                        return r;
                    });
            row.setQueryCount(row.getQueryCount() + 1);
            rateLimitRepository.save(row);
        } else {
            RateLimit row = rateLimitRepository
                    .findByIpAddressAndQueryDate(ip, LocalDate.now())
                    .orElseGet(() -> {
                        RateLimit r = new RateLimit();
                        r.setIpAddress(ip);
                        r.setQueryDate(LocalDate.now());
                        return r;
                    });
            row.setQueryCount(row.getQueryCount() + 1);
            rateLimitRepository.save(row);
        }
    }

    // -------------------------------------------------------------------------

    public record RateLimitResult(boolean allowed, int limit, int remaining) {
        static RateLimitResult allowed(int limit, int remaining) {
            return new RateLimitResult(true,  limit, remaining);
        }
        static RateLimitResult denied(int limit) {
            return new RateLimitResult(false, limit, 0);
        }
    }
}
