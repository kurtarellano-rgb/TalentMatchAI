package TalentMatchAI.security;

import TalentMatchAI.user.entity.Role;
import TalentMatchAI.user.entity.User;
import TalentMatchAI.user.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CustomUserDetailsServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private CustomUserDetailsService userDetailsService;

    private User user;


    @BeforeEach
    void setUp() {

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
    }


    @Test
    void shouldLoadUserByEmail() {

        when(userRepository.findByEmailIgnoreCase(
            "sample@example.com"
        )).thenReturn(Optional.of(user));

        UserDetails details =
            userDetailsService.loadUserByUsername(
                "sample@example.com"
            );

        assertThat(details.getUsername())
            .isEqualTo("sample@example.com");

        assertThat(details.getPassword())
            .isEqualTo("MOCK_PASSWORD_HASH");

        assertThat(details.isEnabled())
            .isTrue();
    }


    @Test
    void shouldNormalizeEmailBeforeLookup() {

        when(userRepository.findByEmailIgnoreCase(
            "sample@example.com"
        )).thenReturn(Optional.of(user));

        userDetailsService.loadUserByUsername(
            " SAMPLE@EXAMPLE.COM "
        );

        verify(userRepository)
            .findByEmailIgnoreCase(
                "sample@example.com"
            );
    }


    @Test
    void shouldConvertRolesToGrantedAuthorities() {

        user.addRole(
            new Role(
                "INTERVIEWER",
                "Conducts interviews"
            )
        );

        when(userRepository.findByEmailIgnoreCase(
            "sample@example.com"
        )).thenReturn(Optional.of(user));

        UserDetails details =
            userDetailsService.loadUserByUsername(
                "sample@example.com"
            );

        assertThat(details.getAuthorities())
            .extracting(
                GrantedAuthority::getAuthority
            )
            .containsExactlyInAnyOrder(
                "ROLE_HR",
                "ROLE_INTERVIEWER"
            );
    }


    @Test
    void shouldRejectUnknownEmail() {

        when(userRepository.findByEmailIgnoreCase(
            "unknown@example.com"
        )).thenReturn(Optional.empty());

        assertThatThrownBy(() ->
            userDetailsService.loadUserByUsername(
                "unknown@example.com"
            )
        )
            .isInstanceOf(
                UsernameNotFoundException.class
            )
            .hasMessage("Invalid credentials");
    }


    @Test
    void shouldRejectBlankEmail() {

        assertThatThrownBy(() ->
            userDetailsService.loadUserByUsername(
                " "
            )
        )
            .isInstanceOf(
                UsernameNotFoundException.class
            );

        verifyNoInteractions(userRepository);
    }


    @Test
    void shouldRejectNullEmail() {

        assertThatThrownBy(() ->
            userDetailsService.loadUserByUsername(
                null
            )
        )
            .isInstanceOf(
                UsernameNotFoundException.class
            );

        verifyNoInteractions(userRepository);
    }


    @Test
    void shouldIdentifyDisabledAccount() {

        user.setActive(false);

        when(userRepository.findByEmailIgnoreCase(
            "sample@example.com"
        )).thenReturn(Optional.of(user));

        UserDetails details =
            userDetailsService.loadUserByUsername(
                "sample@example.com"
            );

        assertThat(details.isEnabled())
            .isFalse();
    }


    @Test
    void shouldEraseCredentials() {

        CustomUserDetails details =
            new CustomUserDetails(user);

        details.eraseCredentials();

        assertThat(details.getPassword())
            .isNull();

        assertThat(user.getPasswordHash())
            .isEqualTo("MOCK_PASSWORD_HASH");
    }


    @Test
    void shouldProvideDefaultAccountFlags() {

        CustomUserDetails details =
            new CustomUserDetails(user);

        assertThat(details.isAccountNonExpired())
            .isTrue();

        assertThat(details.isAccountNonLocked())
            .isTrue();

        assertThat(details.isCredentialsNonExpired())
            .isTrue();
    }
}