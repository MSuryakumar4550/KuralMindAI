package com.kuralmindai.repository;

import com.kuralmindai.entity.RateLimit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface RateLimitRepository extends JpaRepository<RateLimit, UUID> {

    Optional<RateLimit> findByUserIdAndQueryDate(UUID userId, LocalDate date);

    Optional<RateLimit> findByIpAddressAndQueryDate(String ipAddress, LocalDate date);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("DELETE FROM RateLimit r WHERE r.userId = :userId")
    void deleteByUserId(@org.springframework.data.repository.query.Param("userId") UUID userId);
}
