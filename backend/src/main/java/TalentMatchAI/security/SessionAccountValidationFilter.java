package TalentMatchAI.security;

import TalentMatchAI.user.entity.User;
import TalentMatchAI.user.repository.UserRepository;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;

import org.springframework.security.core.context.SecurityContextHolder;

import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;

import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

public class SessionAccountValidationFilter
        extends OncePerRequestFilter {

    private final UserRepository userRepository;

    private final SecurityContextLogoutHandler logoutHandler =
        new SecurityContextLogoutHandler();


    public SessionAccountValidationFilter(
        UserRepository userRepository
    ) {

        this.userRepository = userRepository;
    }


    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {

        Authentication authentication =
            SecurityContextHolder
                .getContext()
                .getAuthentication();

        if (authentication != null
                && authentication.isAuthenticated()
                && authentication.getPrincipal()
                    instanceof CustomUserDetails principal) {

            Optional<User> account =
                userRepository.findByIdWithDetails(
                    principal.getUserId()
                );

            boolean valid = account
                .filter(User::isActive)
                .filter(user ->
                    user.getEmail().equals(
                        principal.getUsername()
                    )
                )
                .filter(user ->
                    authoritiesMatch(
                        user,
                        authentication
                    )
                )
                .isPresent();

            if (!valid) {

                logoutHandler.logout(
                    request,
                    response,
                    authentication
                );

                response.setStatus(
                    HttpServletResponse.SC_UNAUTHORIZED
                );

                response.setContentType(
                    "application/json"
                );

                response.setHeader(
                    "Cache-Control",
                    "no-store"
                );

                response.getWriter().write(
                    """
                    {
                        "status": 401,
                        "message": "Session is no longer valid"
                    }
                    """
                );

                return;
            }
        }

        filterChain.doFilter(request, response);
    }


    private boolean authoritiesMatch(
        User user,
        Authentication authentication
    ) {

        Set<String> currentAuthorities =
            user.getRoles()
                .stream()
                .map(role ->
                    "ROLE_" + role.getName()
                )
                .collect(Collectors.toSet());

        Set<String> sessionAuthorities =
            authentication.getAuthorities()
                .stream()
                .map(GrantedAuthority::getAuthority)
                .filter(authority ->
                    authority != null
                        && authority.startsWith("ROLE_")
                )
                .collect(Collectors.toSet());

        return currentAuthorities.equals(
            sessionAuthorities
        );
    }
}