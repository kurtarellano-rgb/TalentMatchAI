package TalentMatchAI.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import org.springframework.http.HttpMethod;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;

import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    // Local development configuration

    @Bean
    @Profile("local & !live")
    public SecurityFilterChain localSecurityFilterChain(
        HttpSecurity http
    ) throws Exception {

        http

            .csrf(AbstractHttpConfigurer::disable)

            .formLogin(AbstractHttpConfigurer::disable)

            .httpBasic(AbstractHttpConfigurer::disable)

            .authorizeHttpRequests(auth -> auth

                .requestMatchers(
                    HttpMethod.GET,
                    "/api/business-units",
                    "/api/business-units/**",
                    "/api/projects",
                    "/api/projects/**"
                ).permitAll()

                .anyRequest().denyAll()
            );

        return http.build();
    }


    // Non-local configuration

    @Bean
    @Profile("!local | live")
    public SecurityFilterChain protectedSecurityFilterChain(
        HttpSecurity http
    ) throws Exception {

        http

            .formLogin(AbstractHttpConfigurer::disable)

            .httpBasic(AbstractHttpConfigurer::disable)

            .authorizeHttpRequests(auth -> auth

                .anyRequest().denyAll()
            );

        return http.build();
    }
}