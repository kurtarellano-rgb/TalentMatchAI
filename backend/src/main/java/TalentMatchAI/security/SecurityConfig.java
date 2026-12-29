package TalentMatchAI.security;

import TalentMatchAI.user.repository.UserRepository;
import jakarta.servlet.http.HttpServletResponse;
import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.intercept.AuthorizationFilter;
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy;
import org.springframework.security.web.authentication.session.CompositeSessionAuthenticationStrategy;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfAuthenticationStrategy;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

  // ==========================================
  // SECURITY CONTEXT REPOSITORY
  // ==========================================

  @Bean
  public SecurityContextRepository securityContextRepository() {

    return new HttpSessionSecurityContextRepository();
  }

  // ==========================================
  // CSRF TOKEN REPOSITORY
  // ==========================================

  @Bean
  public CsrfTokenRepository csrfTokenRepository() {

    return new HttpSessionCsrfTokenRepository();
  }

  // ==========================================
  // SESSION AUTHENTICATION STRATEGY
  // ==========================================

  @Bean
  public SessionAuthenticationStrategy sessionAuthenticationStrategy(
      CsrfTokenRepository csrfTokenRepository) {

    return new CompositeSessionAuthenticationStrategy(
        List.of(
            new ChangeSessionIdAuthenticationStrategy(),
            new CsrfAuthenticationStrategy(csrfTokenRepository)));
  }

  // ==========================================
  // SECURITY FILTER CHAIN
  // ==========================================

  @Bean
  public SecurityFilterChain securityFilterChain(
      HttpSecurity http,
      SecurityContextRepository securityContextRepository,
      CsrfTokenRepository csrfTokenRepository,
      UserRepository userRepository)
      throws Exception {

    http

        // ======================================
        // CSRF PROTECTION
        // ======================================

        .csrf(csrf -> csrf.csrfTokenRepository(csrfTokenRepository))

        // ======================================
        // SECURITY CONTEXT PERSISTENCE
        // ======================================

        .securityContext(
            context ->
                context
                    .securityContextRepository(securityContextRepository)
                    .requireExplicitSave(true))

        // ======================================
        // SESSION MANAGEMENT
        // ======================================

        .sessionManagement(
            session -> session.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))

        // ======================================
        // DISABLE DEFAULT LOGIN MECHANISMS
        // ======================================

        .formLogin(AbstractHttpConfigurer::disable)
        .httpBasic(AbstractHttpConfigurer::disable)
        .requestCache(AbstractHttpConfigurer::disable)

        // Disable built-in logout endpoint.
        // AuthenticationController handles logout.

        .logout(AbstractHttpConfigurer::disable)

        // ======================================
        // HTTP AUTHENTICATION ERRORS
        // ======================================

        .exceptionHandling(
            exceptions ->
                exceptions
                    .authenticationEntryPoint(
                        (request, response, exception) -> {
                          response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);

                          response.setContentType("application/json");

                          response
                              .getWriter()
                              .write(
                                  """
                                  {
                                      "status": 401,
                                      "message": "Authentication is required"
                                  }
                                  """);
                        })
                    .accessDeniedHandler(
                        (request, response, exception) -> {
                          response.setStatus(HttpServletResponse.SC_FORBIDDEN);

                          response.setContentType("application/json");

                          response
                              .getWriter()
                              .write(
                                  """
                                  {
                                      "status": 403,
                                      "message": "Access denied or invalid CSRF token"
                                  }
                                  """);
                        }))

        // ======================================
        // HR members share the same permissions
        .authorizeHttpRequests(
            auth ->
                auth.requestMatchers(HttpMethod.GET, "/api/auth/csrf")
                    .permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/auth/login", "/api/auth/register")
                    .permitAll()
                    .requestMatchers(
                        "/api/auth/me",
                        "/api/auth/logout",
                        "/api/work/**",
                        "/api/business-units/**",
                        "/api/projects/**")
                    .authenticated()
                    .anyRequest()
                    .denyAll())

        // ======================================
        // VALIDATE AUTHENTICATED SESSIONS
        // ======================================

        .addFilterBefore(
            new SessionAccountValidationFilter(userRepository), AuthorizationFilter.class);

    return http.build();
  }
}
