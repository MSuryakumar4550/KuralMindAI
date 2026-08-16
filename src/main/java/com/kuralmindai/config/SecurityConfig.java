package com.kuralmindai.config;

import com.kuralmindai.security.JwtAuthFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(org.springframework.security.config.Customizer.withDefaults())
            .csrf(csrf -> csrf.disable())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Public endpoints — guests and users alike
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/api/wisdom").permitAll()
                .requestMatchers("/api/chat").permitAll()
                .requestMatchers("/api/health").permitAll()
                .requestMatchers("/api/speech/**").permitAll()
                .requestMatchers("/api/test-embedding").permitAll()
                .requestMatchers("/api/admin/**").permitAll()
                .requestMatchers("/h2-console/**").permitAll()
                
                // Allow static frontend files (React/Nuxt)
                .requestMatchers("/", "/index.html", "/favicon.ico", "/*.css", "/*.js", "/_nuxt/**", "/assets/**", "/static/**").permitAll()
                
                // Everything else requires a valid JWT
                .anyRequest().authenticated()
            )
            .headers(h -> h.frameOptions(f -> f.sameOrigin())) // H2 console iframes
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
