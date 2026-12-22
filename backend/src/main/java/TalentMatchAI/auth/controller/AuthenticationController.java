package TalentMatchAI.auth.controller;

import TalentMatchAI.auth.dto.AuthenticatedUserResponse;
import TalentMatchAI.auth.dto.CsrfTokenResponse;
import TalentMatchAI.auth.dto.LoginRequest;

import TalentMatchAI.auth.service.AuthenticationService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import jakarta.validation.Valid;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;

import org.springframework.security.core.Authentication;

import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;

import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;

import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;

import org.springframework.security.web.context.SecurityContextRepository;

import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.CsrfTokenRepository;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthenticationController {

    private final AuthenticationService authenticationService;

    private final SecurityContextRepository
        securityContextRepository;

    private final SessionAuthenticationStrategy
        sessionAuthenticationStrategy;

    private final CsrfTokenRepository csrfTokenRepository;

    private final SecurityContextLogoutHandler logoutHandler =
        new SecurityContextLogoutHandler();


    public AuthenticationController(
        AuthenticationService authenticationService,
        SecurityContextRepository securityContextRepository,
        SessionAuthenticationStrategy sessionAuthenticationStrategy,
        CsrfTokenRepository csrfTokenRepository
    ) {

        this.authenticationService =
            authenticationService;

        this.securityContextRepository =
            securityContextRepository;

        this.sessionAuthenticationStrategy =
            sessionAuthenticationStrategy;

        this.csrfTokenRepository =
            csrfTokenRepository;
    }


    // ==========================================
    // RETRIEVE CSRF TOKEN
    // ==========================================

    @GetMapping("/csrf")
    public ResponseEntity<CsrfTokenResponse> getCsrfToken(
        CsrfToken csrfToken
    ) {

        CsrfTokenResponse response =
            new CsrfTokenResponse(
                csrfToken.getHeaderName(),
                csrfToken.getParameterName(),
                csrfToken.getToken()
            );

        return ResponseEntity.ok()

            .cacheControl(CacheControl.noStore())

            .body(response);
    }


    // ==========================================
    // LOGIN
    // ==========================================

    @PostMapping("/login")
    public ResponseEntity<AuthenticatedUserResponse> login(
        @Valid @RequestBody LoginRequest loginRequest,
        HttpServletRequest request,
        HttpServletResponse response
    ) {

        Authentication existingAuthentication =
            SecurityContextHolder
                .getContext()
                .getAuthentication();

        if (existingAuthentication != null
                && existingAuthentication.isAuthenticated()
                && existingAuthentication.getPrincipal()
                    instanceof TalentMatchAI.security.CustomUserDetails) {

            throw new IllegalStateException(
                "Log out before starting another session"
            );
        }

        Authentication authentication =
            authenticationService.authenticate(
                loginRequest
            );

        AuthenticatedUserResponse authenticatedUser =
            authenticationService.getAuthenticatedUser(
                authentication
            );

        sessionAuthenticationStrategy.onAuthentication(
            authentication,
            request,
            response
        );

        SecurityContext securityContext =
            SecurityContextHolder.createEmptyContext();

        securityContext.setAuthentication(
            authentication
        );

        SecurityContextHolder.setContext(
            securityContext
        );

        securityContextRepository.saveContext(
            securityContext,
            request,
            response
        );

        return ResponseEntity.ok()

            .cacheControl(CacheControl.noStore())

            .body(authenticatedUser);
    }


    // ==========================================
    // CURRENT AUTHENTICATED EMPLOYEE
    // ==========================================

    @GetMapping("/me")
    public ResponseEntity<AuthenticatedUserResponse>
            getCurrentUser(
                Authentication authentication
            ) {

        AuthenticatedUserResponse response =
            authenticationService.getAuthenticatedUser(
                authentication
            );

        return ResponseEntity.ok()

            .cacheControl(CacheControl.noStore())

            .body(response);
    }


    // ==========================================
    // LOGOUT
    // ==========================================

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
        Authentication authentication,
        HttpServletRequest request,
        HttpServletResponse response
    ) {

        if (authentication == null
                || !authentication.isAuthenticated()) {

            throw new AuthenticationCredentialsNotFoundException(
                "Authentication is required"
            );
        }

        csrfTokenRepository.saveToken(
            null,
            request,
            response
        );

        logoutHandler.logout(
            request,
            response,
            authentication
        );

        return ResponseEntity.noContent()

            .cacheControl(CacheControl.noStore())

            .build();
    }
}