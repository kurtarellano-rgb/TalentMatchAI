package TalentMatchAI.auth.service;

import TalentMatchAI.auth.dto.AuthenticatedUserResponse;
import TalentMatchAI.auth.dto.LoginRequest;

import TalentMatchAI.organization.entity.BusinessUnit;

import TalentMatchAI.security.CustomUserDetails;

import TalentMatchAI.user.entity.Role;
import TalentMatchAI.user.entity.User;
import TalentMatchAI.user.repository.UserRepository;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import org.springframework.security.core.Authentication;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AuthenticationService {

    private final AuthenticationManager authenticationManager;

    private final UserRepository userRepository;


    // Constructor dependency injection

    public AuthenticationService(
        AuthenticationManager authenticationManager,
        UserRepository userRepository
    ) {

        this.authenticationManager =
            authenticationManager;

        this.userRepository =
            userRepository;
    }


    // ==========================================
    // AUTHENTICATE EMPLOYEE
    // ==========================================

    public Authentication authenticate(
        LoginRequest request
    ) {

        validateCredentials(request);

        String email = request.email()
            .strip()
            .toLowerCase(Locale.ROOT);

        UsernamePasswordAuthenticationToken
                authenticationToken =

            UsernamePasswordAuthenticationToken
                .unauthenticated(
                    email,
                    request.password()
                );

        return authenticationManager.authenticate(
            authenticationToken
        );
    }


    // ==========================================
    // RETRIEVE AUTHENTICATED EMPLOYEE
    // ==========================================

    @Transactional(readOnly = true)
    public AuthenticatedUserResponse
            getAuthenticatedUser(
                Authentication authentication
            ) {

        CustomUserDetails principal =
            getPrincipal(authentication);

        UUID userId = principal.getUserId();

        User user = userRepository
            .findByIdWithDetails(userId)
            .orElseThrow(() ->
                new BadCredentialsException(
                    "Authentication is required"
                )
            );

        if (!user.isActive()) {

            throw new BadCredentialsException(
                "Authentication is required"
            );
        }

        return toResponse(user);
    }


    // ==========================================
    // VALIDATE AUTHENTICATION PRINCIPAL
    // ==========================================

    private CustomUserDetails getPrincipal(
        Authentication authentication
    ) {

        if (authentication == null
                || !authentication.isAuthenticated()
                || !(authentication.getPrincipal()
                    instanceof CustomUserDetails principal)) {

            throw new BadCredentialsException(
                "Authentication is required"
            );
        }

        return principal;
    }


    // ==========================================
    // VALIDATE LOGIN CREDENTIALS
    // ==========================================

    private void validateCredentials(
        LoginRequest request
    ) {

        if (request == null
                || request.email() == null
                || request.email().isBlank()
                || request.password() == null
                || request.password().isBlank()) {

            throw new BadCredentialsException(
                "Invalid email or password"
            );
        }

        if (request.email().length() > 255
                || request.password().length() > 64) {

            throw new BadCredentialsException(
                "Invalid email or password"
            );
        }

        int passwordBytes = request.password()
            .getBytes(StandardCharsets.UTF_8)
            .length;

        if (passwordBytes > 72) {

            throw new BadCredentialsException(
                "Invalid email or password"
            );
        }
    }


    // ==========================================
    // ENTITY TO DTO MAPPING
    // ==========================================

    private AuthenticatedUserResponse toResponse(
        User user
    ) {

        BusinessUnit businessUnit =
            user.getBusinessUnit();

        Set<String> roleNames =
            user.getRoles()
                .stream()
                .map(Role::getName)
                .collect(Collectors.toUnmodifiableSet());

        return new AuthenticatedUserResponse(

            user.getId(),

            user.getFirstName(),

            user.getLastName(),

            user.getFullName(),

            user.getEmail(),

            user.getPosition(),

            businessUnit != null
                ? businessUnit.getId()
                : null,

            businessUnit != null
                ? businessUnit.getName()
                : null,

            roleNames
        );
    }
}