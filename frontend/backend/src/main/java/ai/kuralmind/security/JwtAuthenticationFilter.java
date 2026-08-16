package ai.kuralmind.security;
import ai.kuralmind.user.User;
import ai.kuralmind.user.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
  private final JwtService jwt; private final UserRepository users; private final RestAuthenticationEntryPoint entryPoint;
  public JwtAuthenticationFilter(JwtService jwt, UserRepository users, RestAuthenticationEntryPoint entryPoint) { this.jwt=jwt; this.users=users; this.entryPoint=entryPoint; }
  @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws ServletException, IOException {
    String header=request.getHeader("Authorization");
    if (header == null || !header.startsWith("Bearer ")) { chain.doFilter(request,response); return; }
    try {
      User user=users.findById(jwt.userId(header.substring(7))).orElseThrow();
      SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(user, null, AuthorityUtils.NO_AUTHORITIES));
      chain.doFilter(request,response);
    } catch (Exception ex) { SecurityContextHolder.clearContext(); entryPoint.commence(request,response,new org.springframework.security.authentication.BadCredentialsException("Invalid token", ex)); }
  }
}
