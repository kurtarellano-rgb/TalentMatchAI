package TalentMatchAI.security;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;

import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

import org.springframework.security.test.context.support.WithMockUser;

import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringJUnitConfig(MethodSecurityTest.TestConfig.class)
class MethodSecurityTest {

    @Autowired
    private ProtectedService protectedService;


    @Configuration
    @EnableMethodSecurity
    static class TestConfig {

        @Bean
        ProtectedService protectedService() {

            return new ProtectedService();
        }
    }


    public static class ProtectedService {

        @PreAuthorize("hasRole('ADMIN')")
        public String adminOperation() {

            return "ADMIN_OPERATION_SUCCESS";
        }


        @PreAuthorize("hasRole('HR')")
        public String hrOperation() {

            return "HR_OPERATION_SUCCESS";
        }


        @PreAuthorize("hasAnyRole('HR', 'REQUESTER')")
        public String requisitionOperation() {

            return "REQUISITION_OPERATION_SUCCESS";
        }
    }


    @Test
    @WithMockUser(roles = "ADMIN")
    void shouldAllowAdministratorOperation() {

        assertThat(protectedService.adminOperation())
            .isEqualTo("ADMIN_OPERATION_SUCCESS");
    }


    @Test
    @WithMockUser(roles = "HR")
    void shouldRejectHRFromAdministratorOperation() {

        assertThatThrownBy(() ->
            protectedService.adminOperation()
        ).isInstanceOf(
            AccessDeniedException.class
        );
    }


    @Test
    @WithMockUser(roles = "HR")
    void shouldAllowHROperation() {

        assertThat(protectedService.hrOperation())
            .isEqualTo("HR_OPERATION_SUCCESS");
    }


    @Test
    @WithMockUser(roles = "ADMIN")
    void shouldRejectAdministratorWithoutHRRole() {

        assertThatThrownBy(() ->
            protectedService.hrOperation()
        ).isInstanceOf(
            AccessDeniedException.class
        );
    }


    @Test
    @WithMockUser(roles = {"ADMIN", "HR"})
    void shouldAllowEmployeeWithMultipleRoles() {

        assertThat(protectedService.adminOperation())
            .isEqualTo("ADMIN_OPERATION_SUCCESS");

        assertThat(protectedService.hrOperation())
            .isEqualTo("HR_OPERATION_SUCCESS");
    }


    @Test
    @WithMockUser(roles = "REQUESTER")
    void shouldAllowRequesterOperation() {

        assertThat(
            protectedService.requisitionOperation()
        ).isEqualTo(
            "REQUISITION_OPERATION_SUCCESS"
        );
    }


    @Test
    @WithMockUser(roles = "INTERVIEWER")
    void shouldRejectUnauthorizedRequisitionOperation() {

        assertThatThrownBy(() ->
            protectedService.requisitionOperation()
        ).isInstanceOf(
            AccessDeniedException.class
        );
    }


    @Test
    void shouldRejectUnauthenticatedOperation() {

        assertThatThrownBy(() ->
            protectedService.adminOperation()
        ).isInstanceOf(
            AuthenticationCredentialsNotFoundException.class
        );
    }
}