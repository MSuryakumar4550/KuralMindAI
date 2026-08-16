package ai.kuralmind.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/** Fixed-window guard for anonymous, costly AI requests. Use a distributed limiter in multi-instance deployments. */
@Component
public class GuestRateLimitFilter extends OncePerRequestFilter {
  private record Bucket(long minute, int count) {}
  private final Map<String, Bucket> buckets = new ConcurrentHashMap<>(); private final int maximum;
  public GuestRateLimitFilter(@Value("${app.guest-rate-limit.requests-per-minute}") int maximum) { this.maximum=maximum; }
  @Override protected boolean shouldNotFilter(HttpServletRequest request) { String path=request.getRequestURI(); return !(path.equals("/api/wisdom") || path.equals("/api/chat")); }
  @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws ServletException, IOException {
    var auth=SecurityContextHolder.getContext().getAuthentication();
    if (auth != null && auth.isAuthenticated() && !(auth instanceof AnonymousAuthenticationToken)) { chain.doFilter(request,response); return; }
    long minute=System.currentTimeMillis()/60_000; String key=request.getRemoteAddr(); Bucket bucket=buckets.compute(key,(ignored,old) -> old==null || old.minute()!=minute ? new Bucket(minute,1) : new Bucket(minute,old.count()+1));
    if (bucket.count()>maximum) { response.setStatus(429); response.setContentType(MediaType.APPLICATION_JSON_VALUE); response.setHeader("Retry-After", "60"); response.getWriter().write("{\"status\":429,\"error\":\"Too Many Requests\",\"message\":\"Guest AI request limit reached. Please wait a minute or sign in.\",\"timestamp\":\""+Instant.now()+"\"}"); return; }
    chain.doFilter(request,response);
  }
}
