package TalentMatchAI.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.assertThat;

class PasswordConfigTest {

    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setUp() {

        PasswordConfig config = new PasswordConfig();

        passwordEncoder = config.passwordEncoder();
    }


    @Test
    void shouldEncodePassword() {

        String rawPassword =
            "Fictional-Test-Password-2026";

        String encodedPassword =
            passwordEncoder.encode(rawPassword);

        assertThat(encodedPassword)
            .isNotBlank()
            .isNotEqualTo(rawPassword);
    }


    @Test
    void shouldMatchCorrectPassword() {

        String rawPassword =
            "Fictional-Test-Password-2026";

        String encodedPassword =
            passwordEncoder.encode(rawPassword);

        assertThat(
            passwordEncoder.matches(
                rawPassword,
                encodedPassword
            )
        ).isTrue();
    }


    @Test
    void shouldRejectIncorrectPassword() {

        String encodedPassword =
            passwordEncoder.encode(
                "Fictional-Test-Password-2026"
            );

        assertThat(
            passwordEncoder.matches(
                "Incorrect-Test-Password",
                encodedPassword
            )
        ).isFalse();
    }


    @Test
    void shouldGenerateDifferentHashesForSamePassword() {

        String rawPassword =
            "Fictional-Test-Password-2026";

        String firstHash =
            passwordEncoder.encode(rawPassword);

        String secondHash =
            passwordEncoder.encode(rawPassword);

        assertThat(firstHash)
            .isNotEqualTo(secondHash);

        assertThat(
            passwordEncoder.matches(
                rawPassword,
                firstHash
            )
        ).isTrue();

        assertThat(
            passwordEncoder.matches(
                rawPassword,
                secondHash
            )
        ).isTrue();
    }
}