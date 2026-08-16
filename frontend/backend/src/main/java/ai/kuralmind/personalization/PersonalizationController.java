package ai.kuralmind.personalization;

import ai.kuralmind.user.User;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.LinkedHashSet;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** All endpoints in this controller are protected by SecurityConfig and persisted per user in MySQL. */
@RestController @RequestMapping("/api/me")
public class PersonalizationController {
  private final JdbcTemplate jdbc;
  public PersonalizationController(JdbcTemplate jdbc) { this.jdbc=jdbc; }
  public record Favorite(@Min(1) @Max(1330) int kuralNumber) {}
  public record HistoryMessage(@NotBlank @Size(max=20) String role, @NotBlank @Size(max=10000) String content, Instant createdAt) {}
  public record Preferences(@Size(max=32) String preferredLanguage, boolean memoryEnabled) {}
  @GetMapping("/favorites") public Set<Integer> favorites(@AuthenticationPrincipal User user) { return new LinkedHashSet<>(jdbc.queryForList("select kural_number from favorite_kurals where user_id=? order by created_at desc",Integer.class,user.getId())); }
  @PostMapping("/favorites") public void addFavorite(@AuthenticationPrincipal User user, @Valid @RequestBody Favorite favorite) { jdbc.update("insert ignore into favorite_kurals(user_id,kural_number) values (?,?)",user.getId(),favorite.kuralNumber()); }
  @DeleteMapping("/favorites/{kuralNumber}") public void removeFavorite(@AuthenticationPrincipal User user,@PathVariable int kuralNumber) { jdbc.update("delete from favorite_kurals where user_id=? and kural_number=?",user.getId(),kuralNumber); }
  @GetMapping("/chat-history") public List<HistoryMessage> history(@AuthenticationPrincipal User user) { return jdbc.query("select role,content,created_at from chat_history where user_id=? order by id",(rs,row) -> new HistoryMessage(rs.getString("role"),rs.getString("content"),rs.getTimestamp("created_at").toInstant()),user.getId()); }
  @PostMapping("/chat-history") public void addHistory(@AuthenticationPrincipal User user,@Valid @RequestBody HistoryMessage message) { jdbc.update("insert into chat_history(user_id,role,content) values (?,?,?)",user.getId(),message.role(),message.content()); }
  @GetMapping("/preferences") public Preferences preferences(@AuthenticationPrincipal User user) { List<Preferences> rows=jdbc.query("select preferred_language,memory_enabled from user_preferences where user_id=?",(rs,row) -> new Preferences(rs.getString(1),rs.getBoolean(2)),user.getId()); return rows.isEmpty()?new Preferences("English",false):rows.getFirst(); }
  @PutMapping("/preferences") public Preferences updatePreferences(@AuthenticationPrincipal User user,@Valid @RequestBody Preferences update) { jdbc.update("insert into user_preferences(user_id,preferred_language,memory_enabled) values (?,?,?) on duplicate key update preferred_language=values(preferred_language),memory_enabled=values(memory_enabled)",user.getId(),update.preferredLanguage(),update.memoryEnabled()); return update; }
}
