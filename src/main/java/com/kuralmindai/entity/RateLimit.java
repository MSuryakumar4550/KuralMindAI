package com.kuralmindai.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.UUID;

/**
 * Tracks how many AI queries a principal has made today.
 * For guests  → keyed by IP address (userId = null).
 * For users   → keyed by userId      (ipAddress = null).
 *
 * One row per (userId OR ipAddress) per date.
 */
@Entity
@Table(
    name = "rate_limits",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_rate_limit_user_date",  columnNames = {"user_id",    "query_date"}),
        @UniqueConstraint(name = "uq_rate_limit_ip_date",   columnNames = {"ip_address", "query_date"})
    }
)
@Getter
@Setter
@NoArgsConstructor
public class RateLimit {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "user_id")
    private UUID userId;

    @Column(name = "ip_address", length = 64)
    private String ipAddress;

    @Column(name = "query_date", nullable = false)
    private LocalDate queryDate;

    @Column(name = "query_count", nullable = false)
    private int queryCount = 0;
}
