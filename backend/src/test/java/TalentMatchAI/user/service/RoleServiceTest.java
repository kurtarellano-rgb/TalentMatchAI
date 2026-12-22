package TalentMatchAI.user.service;

import TalentMatchAI.common.exception.InvalidRequestException;
import TalentMatchAI.user.dto.RoleResponse;
import TalentMatchAI.user.entity.Role;
import TalentMatchAI.user.repository.RoleRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RoleServiceTest {

    @Mock
    private RoleRepository roleRepository;

    @InjectMocks
    private RoleService roleService;

    private Role hrRole;

    private Role approverRole;

    @BeforeEach
    void setUp() {

        hrRole = new Role(
            "HR",
            "Manages recruitment activities"
        );

        approverRole = new Role(
            "APPROVER",
            "Approves resource requisitions"
        );
    }


    @Test
    void shouldRetrieveAllRoles() {

        when(roleRepository.findAllByOrderByNameAsc())
            .thenReturn(
                List.of(approverRole, hrRole)
            );

        List<RoleResponse> responses =
            roleService.getAllRoles();

        assertThat(responses)
            .hasSize(2);

        assertThat(responses)
            .extracting(RoleResponse::name)
            .containsExactly("APPROVER", "HR");

        verify(roleRepository)
            .findAllByOrderByNameAsc();
    }


    @Test
    void shouldResolveValidRoles() {

        Set<String> requestedRoles =
            Set.of("HR", "APPROVER");

        when(roleRepository.findByNameIn(requestedRoles))
            .thenReturn(
                List.of(hrRole, approverRole)
            );

        Set<Role> roles =
            roleService.resolveRoles(requestedRoles);

        assertThat(roles)
            .extracting(Role::getName)
            .containsExactlyInAnyOrder(
                "HR",
                "APPROVER"
            );
    }


    @Test
    void shouldNormalizeRoleNames() {

        when(roleRepository.findByNameIn(
            Set.of("HR", "APPROVER")
        )).thenReturn(
            List.of(hrRole, approverRole)
        );

        Set<Role> roles =
            roleService.resolveRoles(
                Set.of(" hr ", "approver")
            );

        assertThat(roles)
            .extracting(Role::getName)
            .containsExactlyInAnyOrder(
                "HR",
                "APPROVER"
            );

        verify(roleRepository)
            .findByNameIn(
                Set.of("HR", "APPROVER")
            );
    }


    @Test
    void shouldRemoveDuplicateNormalizedRoles() {

        when(roleRepository.findByNameIn(
            Set.of("HR")
        )).thenReturn(
            List.of(hrRole)
        );

        Set<Role> roles =
            roleService.resolveRoles(
                Set.of("HR", "hr", " HR ")
            );

        assertThat(roles)
            .hasSize(1);

        assertThat(roles)
            .extracting(Role::getName)
            .containsExactly("HR");
    }


    @Test
    void shouldRejectInvalidRoleNames() {

        when(roleRepository.findByNameIn(
            Set.of("HR", "UNKNOWN")
        )).thenReturn(
            List.of(hrRole)
        );

        assertThatThrownBy(() ->
            roleService.resolveRoles(
                Set.of("HR", "UNKNOWN")
            )
        )
            .isInstanceOf(
                InvalidRequestException.class
            )
            .hasMessageContaining("UNKNOWN");
    }


    @Test
    void shouldRejectEmptyRoleCollection() {

        assertThatThrownBy(() ->
            roleService.resolveRoles(Set.of())
        )
            .isInstanceOf(
                InvalidRequestException.class
            )
            .hasMessageContaining(
                "At least one role is required"
            );

        verifyNoInteractions(roleRepository);
    }


    @Test
    void shouldRejectNullRoleCollection() {

        assertThatThrownBy(() ->
            roleService.resolveRoles(null)
        )
            .isInstanceOf(
                InvalidRequestException.class
            );

        verifyNoInteractions(roleRepository);
    }


    @Test
    void shouldRejectBlankRoleName() {

        assertThatThrownBy(() ->
            roleService.resolveRoles(
                Set.of("HR", " ")
            )
        )
            .isInstanceOf(
                InvalidRequestException.class
            )
            .hasMessageContaining(
                "Role name must not be blank"
            );

        verifyNoInteractions(roleRepository);
    }


    @Test
    void shouldRejectNullRoleName() {

        Set<String> requestedRoles =
            new HashSet<>();

        requestedRoles.add("HR");

        requestedRoles.add(null);

        assertThatThrownBy(() ->
            roleService.resolveRoles(requestedRoles)
        )
            .isInstanceOf(
                InvalidRequestException.class
            );

        verifyNoInteractions(roleRepository);
    }
}