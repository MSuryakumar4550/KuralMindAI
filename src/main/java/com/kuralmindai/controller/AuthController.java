package com.kuralmindai.controller;

import com.kuralmindai.dto.AuthResponse;
import com.kuralmindai.dto.LoginRequest;
import com.kuralmindai.dto.RegisterRequest;
import com.kuralmindai.dto.ChangePasswordRequest;
import com.kuralmindai.dto.ResetPasswordRequest;
import com.kuralmindai.entity.User;
import com.kuralmindai.repository.ConversationRepository;
import com.kuralmindai.repository.RateLimitRepository;
import com.kuralmindai.repository.UserRepository;
import com.kuralmindai.security.JwtUtil;
import com.kuralmindai.service.auth.RateLimitService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final RateLimitService rateLimitService;
    private final ConversationRepository conversationRepository;
    private final RateLimitRepository rateLimitRepository;

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req) {
        if (userRepository.existsByEmail(req.email())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "An account with this email already exists."));
        }

        User user = new User();
        user.setName(req.name());
        user.setEmail(req.email());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setTier(User.Tier.FREE);
        userRepository.save(user);

        String token = jwtUtil.generate(user.getId(), user.getEmail());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(buildAuthResponse(token, user, 0));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req) {
        User user = userRepository.findByEmail(req.email()).orElse(null);
        if (user == null || !passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Invalid email or password."));
        }

        String token = jwtUtil.generate(user.getId(), user.getEmail());
        int usedToday = rateLimitService.getUsedToday(user);
        return ResponseEntity.ok(buildAuthResponse(token, user, usedToday));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(@AuthenticationPrincipal User user) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Not authenticated."));
        }
        int usedToday = rateLimitService.getUsedToday(user);
        return ResponseEntity.ok(buildAuthResponse(null, user, usedToday));
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(@AuthenticationPrincipal User user, @Valid @RequestBody ChangePasswordRequest req) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Not authenticated."));
        }
        if (!passwordEncoder.matches(req.oldPassword(), user.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Incorrect old password."));
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "Password changed successfully."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@Valid @RequestBody ResetPasswordRequest req) {
        User user = userRepository.findByEmail(req.email()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "No account found with this email."));
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "Password reset successfully."));
    }

    @GetMapping("/check-email")
    public ResponseEntity<?> checkEmail(@RequestParam String email) {
        boolean exists = userRepository.existsByEmail(email);
        return ResponseEntity.ok(Map.of("exists", exists));
    }

    @DeleteMapping("/me")
    @Transactional
    public ResponseEntity<?> deleteAccount(@AuthenticationPrincipal User user) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Not authenticated."));
        }
        
        // Delete all rate limits for the user
        rateLimitRepository.deleteByUserId(user.getId());
        
        // Delete all conversations (cascades to messages)
        conversationRepository.deleteAll(conversationRepository.findByUserOrderByCreatedAtDesc(user));
        
        // Delete user
        userRepository.delete(user);
        
        return ResponseEntity.ok(Map.of("message", "Account deleted successfully."));
    }

    // -------------------------------------------------------------------------

    private AuthResponse buildAuthResponse(String token, User user, int usedToday) {
        int limit = rateLimitService.dailyLimit(user);
        return new AuthResponse(
                token,
                new AuthResponse.UserInfo(
                        user.getId().toString(),
                        user.getName(),
                        user.getEmail(),
                        user.getTier().name(),
                        limit,
                        usedToday
                )
        );
    }
}
