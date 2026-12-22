package TalentMatchAI.auth.service;

import TalentMatchAI.auth.dto.AuthenticatedUserResponse;
import TalentMatchAI.auth.dto.LoginRequest;

import TalentMatchAI.security.CustomUserDetails;

import TalentMatchAI.user.entity.Role;
import TalentMatchAI.user.entity.User;
import TalentMatchAI.user.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import org.springframework.security.core.Authentication;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthenticationServiceTest {

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private AuthenticationService authenticationService;

    private UUID userId;

    private User user;

    private CustomUserDetails principal;

    private Authentication authenticatedUser;

    private static final String TEST_PASSWORD =
        "Fictional-Test-Password-2026";


    @BeforeEach
    void setUp() {

        userId = UUID.randomUUID();

        user = new User(
            "Sample",
            "Employee",
            "sample@example.com",
            "MOCK_PASSWORD_HASH",
            "HR Specialist",
            null
        );

        user.addRole(
            new Role(
                "HR",
                "Manages recruitment"
            )
        );

        principal = spy(
            new CustomUserDetails(user)
        );

        authenticatedUser =
            UsernamePasswordAuthenticationToken
                .authenticated(
                    principal,
                    null,
                    principal.getAuthorities()
                );
    }


    // ==========================================
    // AUTHENTICATION TESTS
    // ==========================================

    @Test
    void shouldAuthenticateValidCredentials() {

        LoginRequest request = new LoginRequest(
            "sample@example.com",
            TEST_PASSWORD
        );

        when(authenticationManager.authenticate(
            any(Authentication.class)
        )).thenReturn(authenticatedUser);

        Authentication result =
            authenticationService.authenticate(request);

        assertThat(result.isAuthenticated())
            .isTrue();

        assertThat(result.getPrincipal())
            .isEqualTo(principal);

        verify(authenticationManager)
            .authenticate(any(Authentication.class));
    }


    @Test
    void shouldNormalizeEmailBeforeAuthentication() {

        LoginRequest request = new LoginRequest(
            " SAMPLE@EXAMPLE.COM ",
            TEST_PASSWORD
        );

        when(authenticationManager.authenticate(
            any(Authentication.class)
        )).thenReturn(authenticatedUser);

        authenticationService.authenticate(request);

        ArgumentCaptor<Authentication> captor =
            ArgumentCaptor.forClass(
                Authentication.class
            );

        verify(authenticationManager)
            .authenticate(captor.capture());

        Authentication submittedAuthentication =
            captor.getValue();

        assertThat(
            submittedAuthentication.getPrincipal()
        ).isEqualTo("sample@example.com");

        assertThat(
            submittedAuthentication.isAuthenticated()
        ).isFalse();

        assertThat(
            submittedAuthentication.getCredentials()
        ).isEqualTo(TEST_PASSWORD);
    }


    @Test
    void shouldRejectIncorrectPassword() {

        LoginRequest request = new LoginRequest(
            "sample@example.com",
            "Incorrect-Test-Password"
        );

        when(authenticationManager.authenticate(
            any(Authentication.class)
        )).thenThrow(
            new BadCredentialsException(
                "Invalid credentials"
            )
        );

        assertThatThrownBy(() ->
            authenticationService.authenticate(request)
        )
            .isInstanceOf(
                BadCredentialsException.class
            );
    }


    @Test
    void shouldRejectDisabledAccount() {

        LoginRequest request = new LoginRequest(
            "sample@example.com",
            TEST_PASSWORD
        );

        when(authenticationManager.authenticate(
            any(Authentication.class)
        )).thenThrow(
            new DisabledException(
                "Account disabled"
            )
        );

        assertThatThrownBy(() ->
            authenticationService.authenticate(request)
        )
            .isInstanceOf(
                DisabledException.class
            );
    }


    @Test
    void shouldRejectBlankEmail() {

        LoginRequest request = new LoginRequest(
            " ",
            TEST_PASSWORD
        );

        assertThatThrownBy(() ->
            authenticationService.authenticate(request)
        )
            .isInstanceOf(
                BadCredentialsException.class
            );

        verifyNoInteractions(authenticationManager);
    }


    @Test
    void shouldRejectBlankPassword() {

        LoginRequest request = new LoginRequest(
            "sample@example.com",
            " "
        );

        assertThatThrownBy(() ->
            authenticationService.authenticate(request)
        )
            .isInstanceOf(
                BadCredentialsException.class
            );

        verifyNoInteractions(authenticationManager);
    }


    @Test
    void shouldRejectPasswordOverBcryptByteLimit() {

        LoginRequest request = new LoginRequest(
            "sample@example.com",
            "\u3042".repeat(25)
        );

        assertThatThrownBy(() ->
            authenticationService.authenticate(request)
        )
            .isInstanceOf(
                BadCredentialsException.class
            );

        verifyNoInteractions(authenticationManager);
    }


    @Test
    void shouldRejectNullLoginRequest() {

        assertThatThrownBy(() ->
            authenticationService.authenticate(null)
        )
            .isInstanceOf(
                BadCredentialsException.class
            );

        verifyNoInteractions(authenticationManager);
    }


    // ==========================================
    // AUTHENTICATED USER TESTS
    // ==========================================

    @Test
    void shouldRetrieveAuthenticatedUser() {

        when(principal.getUserId())
            .thenReturn(userId);

        when(userRepository.findByIdWithDetails(
            userId
        )).thenReturn(Optional.of(user));

        AuthenticatedUserResponse response =
            authenticationService.getAuthenticatedUser(
                authenticatedUser
            );

        assertThat(response.fullName())
            .isEqualTo("Sample Employee");

        assertThat(response.email())
            .isEqualTo("sample@example.com");

        assertThat(response.position())
            .isEqualTo("HR Specialist");

        assertThat(response.roles())
            .containsExactly("HR");
    }


    @Test
    void shouldRejectMissingAuthentication() {

        assertThatThrownBy(() ->
            authenticationService
                .getAuthenticatedUser(null)
        )
            .isInstanceOf(
                BadCredentialsException.class
            );

        verifyNoInteractions(userRepository);
    }


    @Test
    void shouldRejectUnauthenticatedToken() {

        Authentication unauthenticated =
            UsernamePasswordAuthenticationToken
                .unauthenticated(
                    "sample@example.com",
                    TEST_PASSWORD
                );

        assertThatThrownBy(() ->
            authenticationService
                .getAuthenticatedUser(
                    unauthenticated
                )
        )
            .isInstanceOf(
                BadCredentialsException.class
            );

        verifyNoInteractions(userRepository);
    }


    @Test
    void shouldRejectUnexpectedPrincipalType() {

        Authentication unexpectedAuthentication =
            UsernamePasswordAuthenticationToken
                .authenticated(
                    "sample@example.com",
                    null,
                    java.util.List.of()
                );

        assertThatThrownBy(() ->
            authenticationService
                .getAuthenticatedUser(
                    unexpectedAuthentication
                )
        )
            .isInstanceOf(
                BadCredentialsException.class
            );

        verifyNoInteractions(userRepository);
    }


    @Test
    void shouldRejectDeletedEmployeeAccount() {

        when(principal.getUserId())
            .thenReturn(userId);

        when(userRepository.findByIdWithDetails(
            userId
        )).thenReturn(Optional.empty());

        assertThatThrownBy(() ->
            authenticationService
                .getAuthenticatedUser(
                    authenticatedUser
                )
        )
            .isInstanceOf(
                BadCredentialsException.class
            );
    }


    @Test
    void shouldRejectDeactivatedEmployeeAccount() {

        user.setActive(false);

        when(principal.getUserId())
            .thenReturn(userId);

        when(userRepository.findByIdWithDetails(
            userId
        )).thenReturn(Optional.of(user));

        assertThatThrownBy(() ->
            authenticationService
                .getAuthenticatedUser(
                    authenticatedUser
                )
        )
            .isInstanceOf(
                BadCredentialsException.class
            );
    }
}