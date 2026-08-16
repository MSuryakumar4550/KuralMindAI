package ai.kuralmind.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
  private final SecretKey key; private final long expiryMinutes;
  public JwtService(@Value("${app.jwt.secret}") String secret, @Value("${app.jwt.expiry-minutes}") long expiryMinutes) {
    byte[] decoded;
    try { decoded = Base64.getDecoder().decode(secret); } catch (IllegalArgumentException ex) { decoded = secret.getBytes(StandardCharsets.UTF_8); }
    if (decoded.length < 32) throw new IllegalStateException("JWT_SECRET must contain at least 32 bytes");
    this.key = Keys.hmacShaKeyFor(decoded); this.expiryMinutes = expiryMinutes;
  }
  public String create(Long userId, String email) { Instant now=Instant.now(); return Jwts.builder().subject(userId.toString()).claim("email", email).issuedAt(Date.from(now)).expiration(Date.from(now.plusSeconds(expiryMinutes*60))).signWith(key).compact(); }
  public Long userId(String token) { Claims claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload(); return Long.valueOf(claims.getSubject()); }
}
