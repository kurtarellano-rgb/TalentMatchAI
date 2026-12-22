package TalentMatchAI.user.service;

import TalentMatchAI.common.exception.DuplicateResourceException;
import TalentMatchAI.common.exception.InvalidRequestException;
import TalentMatchAI.common.exception.ResourceNotFoundException;

import TalentMatchAI.organization.entity.BusinessUnit;
import TalentMatchAI.organization.repository.BusinessUnitRepository;

import TalentMatchAI.user.dto.EmployeeDirectoryResponse;
import TalentMatchAI.user.dto.UserCreateRequest;
import TalentMatchAI.user.dto.UserResponse;
import TalentMatchAI.user.dto.UserRoleUpdateRequest;
import TalentMatchAI.user.dto.UserUpdateRequest;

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

import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private BusinessUnitRepository businessUnitRepository;

    @Mock
    private RoleService roleService;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    private UUID userId;

    private UUID businessUnitId;

    private BusinessUnit businessUnit;

    private Role hrRole;

    private Role adminRole;

    private Role interviewerRole;

    private User user;

    private static final String TEST_PASSWORD =
        "Fictional-Test-Password-2026";

    private static final String TEST_HASH =
        "MOCK_ENCODED_PASSWORD";


    @BeforeEach
    void setUp() {

        userId = UUID.randomUUID();

        businessUnitId = UUID.randomUUID();

        businessUnit = new BusinessUnit(
            "TEST-DEV",
            "Test Development Unit",
            "Temporary test business unit"
        );

        hrRole = new Role(
            "HR",
            "Manages recruitment"
        );

        adminRole = new Role(
            "ADMIN",
            "Manages system accounts"
        );

        interviewerRole = new Role(
            "INTERVIEWER",
            "Conducts interviews"
        );

        user = new User(
            "Sample",
            "Employee",
            "sample@example.com",
            TEST_HASH,
            "HR Specialist",
            businessUnit
        );

        user.addRole(hrRole);
    }


    // ==========================================
    // HELPER METHODS
    // ==========================================

    private UserCreateRequest createRequest(
        String email,
        String password,
        UUID unitId
    ) {

        return new UserCreateRequest(
            "Sample",
            "Employee",
            email,
            password,
            "HR Specialist",
            unitId,
            Set.of("HR")
        );
    }


    private void mockUserLookup() {

        when(userRepository.findByIdWithDetails(userId))
            .thenReturn(Optional.of(user));
    }


    private void mockUserSave() {

        when(userRepository.saveAndFlush(any(User.class)))
            .thenAnswer(invocation ->
                invocation.getArgument(0)
            );
    }


    // ==========================================
    // RETRIEVE USERS
    // ==========================================

    @Test
    void shouldRetrieveAllUsers() {

        when(userRepository
            .findAllByOrderByLastNameAscFirstNameAsc())
            .thenReturn(List.of(user));

        List<UserResponse> responses =
            userService.getAllUsers();

        assertThat(responses)
            .hasSize(1);

        assertThat(responses.getFirst().fullName())
            .isEqualTo("Sample Employee");

        assertThat(responses.getFirst().roles())
            .containsExactly("HR");
    }


    @Test
    void shouldRetrieveActiveUsers() {

        when(userRepository
            .findByActiveTrueOrderByLastNameAscFirstNameAsc())
            .thenReturn(List.of(user));

        List<UserResponse> responses =
            userService.getActiveUsers();

        assertThat(responses)
            .hasSize(1);

        assertThat(responses.getFirst().active())
            .isTrue();
    }


    @Test
    void shouldRetrieveUserById() {

        mockUserLookup();

        UserResponse response =
            userService.getUserById(userId);

        assertThat(response.email())
            .isEqualTo("sample@example.com");

        assertThat(response.fullName())
            .isEqualTo("Sample Employee");

        assertThat(response.businessUnitName())
            .isEqualTo("Test Development Unit");
    }


    @Test
    void shouldRejectNonexistentUser() {

        when(userRepository.findByIdWithDetails(userId))
            .thenReturn(Optional.empty());

        assertThatThrownBy(() ->
            userService.getUserById(userId)
        )
            .isInstanceOf(
                ResourceNotFoundException.class
            )
            .hasMessageContaining("User not found");
    }


    // ==========================================
    // CREATE USER
    // ==========================================

    @Test
    void shouldCreateUserWithHashedPassword() {

        UserCreateRequest request = createRequest(
            "sample@example.com",
            TEST_PASSWORD,
            businessUnitId
        );

        when(userRepository.existsByEmailIgnoreCase(
            "sample@example.com"
        )).thenReturn(false);

        when(businessUnitRepository.findById(
            businessUnitId
        )).thenReturn(
            Optional.of(businessUnit)
        );

        when(roleService.resolveRoles(Set.of("HR")))
            .thenReturn(Set.of(hrRole));

        when(passwordEncoder.encode(TEST_PASSWORD))
            .thenReturn(TEST_HASH);

        mockUserSave();

        UserResponse response =
            userService.createUser(request);

        ArgumentCaptor<User> captor =
            ArgumentCaptor.forClass(User.class);

        verify(userRepository)
            .saveAndFlush(captor.capture());

        User savedUser = captor.getValue();

        assertThat(savedUser.getPasswordHash())
            .isEqualTo(TEST_HASH)
            .isNotEqualTo(TEST_PASSWORD);

        assertThat(response.email())
            .isEqualTo("sample@example.com");

        assertThat(response.roles())
            .containsExactly("HR");

        verify(passwordEncoder)
            .encode(TEST_PASSWORD);
    }


    @Test
    void shouldNormalizeEmailBeforeSaving() {

        UserCreateRequest request = createRequest(
            " SAMPLE@EXAMPLE.COM ",
            TEST_PASSWORD,
            null
        );

        when(roleService.resolveRoles(Set.of("HR")))
            .thenReturn(Set.of(hrRole));

        when(passwordEncoder.encode(TEST_PASSWORD))
            .thenReturn(TEST_HASH);

        mockUserSave();

        UserResponse response =
            userService.createUser(request);

        assertThat(response.email())
            .isEqualTo("sample@example.com");

        verify(userRepository)
            .existsByEmailIgnoreCase(
                "sample@example.com"
            );
    }


    @Test
    void shouldRejectDuplicateEmail() {

        UserCreateRequest request = createRequest(
            "sample@example.com",
            TEST_PASSWORD,
            null
        );

        when(userRepository.existsByEmailIgnoreCase(
            "sample@example.com"
        )).thenReturn(true);

        assertThatThrownBy(() ->
            userService.createUser(request)
        )
            .isInstanceOf(
                DuplicateResourceException.class
            );

        verify(userRepository, never())
            .saveAndFlush(any(User.class));

        verifyNoInteractions(passwordEncoder);
    }


    @Test
    void shouldRejectShortPassword() {

        UserCreateRequest request = createRequest(
            "sample@example.com",
            "short",
            null
        );

        assertThatThrownBy(() ->
            userService.createUser(request)
        )
            .isInstanceOf(
                InvalidRequestException.class
            )
            .hasMessageContaining(
                "15 to 64 characters"
            );

        verifyNoInteractions(passwordEncoder);
    }


    @Test
    void shouldRejectPasswordOverCharacterLimit() {

        UserCreateRequest request = createRequest(
            "sample@example.com",
            "a".repeat(65),
            null
        );

        assertThatThrownBy(() ->
            userService.createUser(request)
        )
            .isInstanceOf(
                InvalidRequestException.class
            );

        verifyNoInteractions(passwordEncoder);
    }


    @Test
    void shouldRejectPasswordOverBcryptByteLimit() {

        String multibytePassword =
            "\u3042".repeat(25);

        UserCreateRequest request = createRequest(
            "sample@example.com",
            multibytePassword,
            null
        );

        assertThatThrownBy(() ->
            userService.createUser(request)
        )
            .isInstanceOf(
                InvalidRequestException.class
            )
            .hasMessageContaining("72-byte limit");

        verifyNoInteractions(passwordEncoder);
    }


    @Test
    void shouldRejectNonexistentBusinessUnit() {

        UserCreateRequest request = createRequest(
            "sample@example.com",
            TEST_PASSWORD,
            businessUnitId
        );

        when(businessUnitRepository.findById(
            businessUnitId
        )).thenReturn(Optional.empty());

        assertThatThrownBy(() ->
            userService.createUser(request)
        )
            .isInstanceOf(
                ResourceNotFoundException.class
            )
            .hasMessageContaining(
                "Business unit not found"
            );

        verifyNoInteractions(passwordEncoder);
    }


    @Test
    void shouldRejectInactiveBusinessUnit() {

        businessUnit.setActive(false);

        UserCreateRequest request = createRequest(
            "sample@example.com",
            TEST_PASSWORD,
            businessUnitId
        );

        when(businessUnitRepository.findById(
            businessUnitId
        )).thenReturn(
            Optional.of(businessUnit)
        );

        assertThatThrownBy(() ->
            userService.createUser(request)
        )
            .isInstanceOf(
                IllegalStateException.class
            )
            .hasMessageContaining(
                "inactive business unit"
            );

        verifyNoInteractions(passwordEncoder);
    }


    @Test
    void shouldCreateUserWithoutBusinessUnit() {

        UserCreateRequest request = createRequest(
            "sample@example.com",
            TEST_PASSWORD,
            null
        );

        when(roleService.resolveRoles(Set.of("HR")))
            .thenReturn(Set.of(hrRole));

        when(passwordEncoder.encode(TEST_PASSWORD))
            .thenReturn(TEST_HASH);

        mockUserSave();

        UserResponse response =
            userService.createUser(request);

        assertThat(response.businessUnitId())
            .isNull();

        assertThat(response.businessUnitName())
            .isNull();

        verifyNoInteractions(businessUnitRepository);
    }


    // ==========================================
    // UPDATE USER
    // ==========================================

    @Test
    void shouldUpdateUserInformation() {

        mockUserLookup();

        mockUserSave();

        UserUpdateRequest request =
            new UserUpdateRequest(
                "Updated",
                "Employee",
                "updated@example.com",
                "Senior HR Specialist",
                null
            );

        UserResponse response =
            userService.updateUser(userId, request);

        assertThat(response.firstName())
            .isEqualTo("Updated");

        assertThat(response.email())
            .isEqualTo("updated@example.com");

        assertThat(response.position())
            .isEqualTo("Senior HR Specialist");

        assertThat(user.getPasswordHash())
            .isEqualTo(TEST_HASH);

        assertThat(response.roles())
            .containsExactly("HR");

        verifyNoInteractions(passwordEncoder);
    }


    @Test
    void shouldRejectDuplicateEmailDuringUpdate() {

        mockUserLookup();

        UserUpdateRequest request =
            new UserUpdateRequest(
                "Sample",
                "Employee",
                "existing@example.com",
                "HR Specialist",
                null
            );

        when(userRepository
            .existsByEmailIgnoreCaseAndIdNot(
                "existing@example.com",
                userId
            )).thenReturn(true);

        assertThatThrownBy(() ->
            userService.updateUser(userId, request)
        )
            .isInstanceOf(
                DuplicateResourceException.class
            );

        verify(userRepository, never())
            .saveAndFlush(any(User.class));
    }


    // ==========================================
    // ROLE MANAGEMENT
    // ==========================================

    @Test
    void shouldReplaceUserRoles() {

        mockUserLookup();

        mockUserSave();

        UserRoleUpdateRequest request =
            new UserRoleUpdateRequest(
                Set.of("INTERVIEWER")
            );

        when(roleService.resolveRoles(
            Set.of("INTERVIEWER")
        )).thenReturn(
            Set.of(interviewerRole)
        );

        UserResponse response =
            userService.updateUserRoles(
                userId,
                request
            );

        assertThat(response.roles())
            .containsExactly("INTERVIEWER")
            .doesNotContain("HR");
    }


    @Test
    void shouldRejectRemovingLastAdministratorRole() {

        user.addRole(adminRole);

        mockUserLookup();

        when(roleService.resolveRoles(Set.of("HR")))
            .thenReturn(Set.of(hrRole));

        when(userRepository
            .countDistinctByRoles_NameAndActiveTrue(
                "ADMIN"
            )).thenReturn(1L);

        UserRoleUpdateRequest request =
            new UserRoleUpdateRequest(
                Set.of("HR")
            );

        assertThatThrownBy(() ->
            userService.updateUserRoles(
                userId,
                request
            )
        )
            .isInstanceOf(
                IllegalStateException.class
            )
            .hasMessageContaining(
                "last active administrator"
            );

        verify(userRepository, never())
            .saveAndFlush(any(User.class));

        assertThat(user.getRoles())
            .contains(adminRole);
    }


    @Test
    void shouldAllowAdminRoleRemovalWhenAnotherExists() {

        user.addRole(adminRole);

        mockUserLookup();

        mockUserSave();

        when(roleService.resolveRoles(Set.of("HR")))
            .thenReturn(Set.of(hrRole));

        when(userRepository
            .countDistinctByRoles_NameAndActiveTrue(
                "ADMIN"
            )).thenReturn(2L);

        UserResponse response =
            userService.updateUserRoles(
                userId,
                new UserRoleUpdateRequest(
                    Set.of("HR")
                )
            );

        assertThat(response.roles())
            .containsExactly("HR");
    }


    // ==========================================
    // ACCOUNT STATUS
    // ==========================================

    @Test
    void shouldDeactivateRegularUser() {

        mockUserLookup();

        mockUserSave();

        UserResponse response =
            userService.updateActiveStatus(
                userId,
                false
            );

        assertThat(response.active())
            .isFalse();
    }


    @Test
    void shouldActivateInactiveUser() {

        user.setActive(false);

        mockUserLookup();

        mockUserSave();

        UserResponse response =
            userService.updateActiveStatus(
                userId,
                true
            );

        assertThat(response.active())
            .isTrue();
    }


    @Test
    void shouldRejectDeactivatingLastAdministrator() {

        user.addRole(adminRole);

        mockUserLookup();

        when(userRepository
            .countDistinctByRoles_NameAndActiveTrue(
                "ADMIN"
            )).thenReturn(1L);

        assertThatThrownBy(() ->
            userService.updateActiveStatus(
                userId,
                false
            )
        )
            .isInstanceOf(
                IllegalStateException.class
            )
            .hasMessageContaining(
                "last active administrator"
            );

        assertThat(user.isActive())
            .isTrue();

        verify(userRepository, never())
            .saveAndFlush(any(User.class));
    }


    @Test
    void shouldAllowAdminDeactivationWhenAnotherExists() {

        user.addRole(adminRole);

        mockUserLookup();

        mockUserSave();

        when(userRepository
            .countDistinctByRoles_NameAndActiveTrue(
                "ADMIN"
            )).thenReturn(2L);

        UserResponse response =
            userService.updateActiveStatus(
                userId,
                false
            );

        assertThat(response.active())
            .isFalse();
    }


    @Test
    void shouldRejectActivationWithInactiveBusinessUnit() {

        user.setActive(false);

        businessUnit.setActive(false);

        mockUserLookup();

        assertThatThrownBy(() ->
            userService.updateActiveStatus(
                userId,
                true
            )
        )
            .isInstanceOf(
                IllegalStateException.class
            )
            .hasMessageContaining(
                "inactive business unit"
            );

        verify(userRepository, never())
            .saveAndFlush(any(User.class));
    }


    @Test
    void shouldNotSaveWhenStatusIsUnchanged() {

        mockUserLookup();

        UserResponse response =
            userService.updateActiveStatus(
                userId,
                true
            );

        assertThat(response.active())
            .isTrue();

        verify(userRepository, never())
            .saveAndFlush(any(User.class));
    }


    // ==========================================
    // EMPLOYEE DIRECTORY
    // ==========================================

    @Test
    void shouldRetrieveEmployeeDirectory() {

        when(userRepository
            .findByActiveTrueOrderByLastNameAscFirstNameAsc())
            .thenReturn(List.of(user));

        List<EmployeeDirectoryResponse> responses =
            userService.getEmployeeDirectory(
                null,
                null,
                null
            );

        assertThat(responses)
            .hasSize(1);

        assertThat(responses.getFirst().fullName())
            .isEqualTo("Sample Employee");

        assertThat(responses.getFirst().position())
            .isEqualTo("HR Specialist");
    }


    @Test
    void shouldSearchEmployeeDirectoryByKeyword() {

        when(userRepository.searchActiveUsers(
            "Sample"
        )).thenReturn(List.of(user));

        List<EmployeeDirectoryResponse> responses =
            userService.getEmployeeDirectory(
                " Sample ",
                null,
                null
            );

        assertThat(responses)
            .hasSize(1);

        verify(userRepository)
            .searchActiveUsers("Sample");
    }


    @Test
    void shouldFilterEmployeeDirectoryByRole() {

        when(roleService.resolveRoles(Set.of("HR")))
            .thenReturn(Set.of(hrRole));

        when(userRepository
            .findDistinctByRoles_NameAndActiveTrueOrderByLastNameAscFirstNameAsc(
                "HR"
            )).thenReturn(List.of(user));

        List<EmployeeDirectoryResponse> responses =
            userService.getEmployeeDirectory(
                null,
                "hr",
                null
            );

        assertThat(responses)
            .hasSize(1);

        verify(roleService)
            .resolveRoles(Set.of("HR"));
    }


    @Test
    void shouldExcludeEmployeesWithNonmatchingRoles() {

        when(roleService.resolveRoles(
            Set.of("INTERVIEWER")
        )).thenReturn(
            Set.of(interviewerRole)
        );

        when(userRepository.searchActiveUsers(
            "Sample"
        )).thenReturn(List.of(user));

        List<EmployeeDirectoryResponse> responses =
            userService.getEmployeeDirectory(
                "Sample",
                "INTERVIEWER",
                null
            );

        assertThat(responses)
            .isEmpty();
    }


    @Test
    void shouldExcludeEmployeesFromInactiveBusinessUnits() {

        businessUnit.setActive(false);

        when(userRepository
            .findByActiveTrueOrderByLastNameAscFirstNameAsc())
            .thenReturn(List.of(user));

        List<EmployeeDirectoryResponse> responses =
            userService.getEmployeeDirectory(
                null,
                null,
                null
            );

        assertThat(responses)
            .isEmpty();
    }


    @Test
    void shouldIncludeEmployeesWithoutBusinessUnits() {

        user.setBusinessUnit(null);

        when(userRepository
            .findByActiveTrueOrderByLastNameAscFirstNameAsc())
            .thenReturn(List.of(user));

        List<EmployeeDirectoryResponse> responses =
            userService.getEmployeeDirectory(
                null,
                null,
                null
            );

        assertThat(responses)
            .hasSize(1);

        assertThat(responses.getFirst().businessUnitId())
            .isNull();
    }
}