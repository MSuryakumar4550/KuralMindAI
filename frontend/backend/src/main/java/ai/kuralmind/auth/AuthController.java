package ai.kuralmind.auth;

import ai.kuralmind.security.JwtService;
import ai.kuralmind.user.User;
import ai.kuralmind.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/auth")
public class AuthController {
  private final UserRepository users; private final PasswordEncoder passwords; private final JwtService jwt;
  public AuthController(UserRepository users, PasswordEncoder passwords, JwtService jwt) { this.users=users; this.passwords=passwords; this.jwt=jwt; }
  public record Credentials(@NotBlank @Email String email, @NotBlank @Size(min=8,max=128) String password, @Size(max=100) String displayName) {}
  public record AuthResponse(String token, UserResponse user) {}
  public record UserResponse(Long id, String email, String displayName) { static UserResponse from(User u) { return new UserResponse(u.getId(),u.getEmail(),u.getDisplayName()); } }
  @PostMapping("/register") public ResponseEntity<AuthResponse> register(@Valid @RequestBody Credentials input) {
    String email=input.email().trim().toLowerCase(Locale.ROOT); if (users.existsByEmailIgnoreCase(email)) return ResponseEntity.status(HttpStatus.CONFLICT).build();
    String name=input.displayName()==null || input.displayName().isBlank() ? email.substring(0,email.indexOf('@')) : input.displayName().trim(); User user=users.save(new User(email,passwords.encode(input.password()),name)); return ResponseEntity.status(HttpStatus.CREATED).body(new AuthResponse(jwt.create(user.getId(),user.getEmail()),UserResponse.from(user)));
  }
  @PostMapping("/login") public AuthResponse login(@Valid @RequestBody Credentials input) {
    User user=users.findByEmailIgnoreCase(input.email().trim()).filter(u -> passwords.matches(input.password(),u.getPasswordHash())).orElseThrow(() -> new InvalidCredentialsException()); return new AuthResponse(jwt.create(user.getId(),user.getEmail()),UserResponse.from(user));
  }
  @GetMapping("/me") public UserResponse me(@AuthenticationPrincipal User user) { return UserResponse.from(user); }
  @ResponseStatus(HttpStatus.UNAUTHORIZED) static class InvalidCredentialsException extends RuntimeException {}
}
