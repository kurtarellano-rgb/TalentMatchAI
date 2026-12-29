package TalentMatchAI.user.repository;

import TalentMatchAI.organization.entity.BusinessUnit;
import TalentMatchAI.organization.repository.BusinessUnitRepository;
import TalentMatchAI.user.entity.Role;
import TalentMatchAI.user.entity.User;

import jakarta.persistence.EntityManager;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("local")
@Transactional
class UserRepositoryTest {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private BusinessUnitRepository businessUnitRepository;

    @Autowired
    private EntityManager entityManager;


    // ==========================================
    // HELPER METHODS
    // ==========================================

    private BusinessUnit createBusinessUnit() {

        BusinessUnit businessUnit = new BusinessUnit(
            "TEST-" + UUID.randomUUID(),
            "Test Development Unit",
            "Temporary integration test business unit"
        );

        return businessUnitRepository.saveAndFlush(
            businessUnit
        );
    }


    private User createUser(
        String firstName,
        String lastName,
        BusinessUnit businessUnit
    ) {

        String email =
            "test-" + UUID.randomUUID() + "@example.com";

        User user = new User(
            firstName,
            lastName,
            email,
            "TEST_HASH_NOT_FOR_AUTHENTICATION",
            "Test Software Developer",
            businessUnit
        );

        return userRepository.saveAndFlush(user);
    }


    private Role getRole(String roleName) {

        return roleRepository.findByName(roleName)
            .orElseThrow(() ->
                new IllegalStateException(
                    "Required system role not found: "
                        + roleName
                )
            );
    }


    // ==========================================
    // ROLE REPOSITORY TESTS
    // ==========================================

    @Test
    void shouldRetrieveDefaultSystemRoles() {

        List<Role> roles =
            roleRepository.findAllByOrderByNameAsc();

        assertThat(roles)
            .extracting(Role::getName)
            .contains(
                "ADMIN",
                "APPROVER",
                "HR",
                "INTERVIEWER",
                "REQUESTER"
            );
    }


    @Test
    void shouldFindRoleByName() {

        Role role = getRole("HR");

        assertThat(role.getId()).isNotNull();

        assertThat(role.getName())
            .isEqualTo("HR");

        assertThat(roleRepository.existsByName("HR"))
            .isTrue();
    }


    @Test
    void shouldRetrieveMultipleRoles() {

        List<Role> roles =
            roleRepository.findByNameIn(
                List.of("HR", "APPROVER")
            );

        assertThat(roles)
            .extracting(Role::getName)
            .containsExactlyInAnyOrder(
                "HR",
                "APPROVER"
            );
    }


    // ==========================================
    // USER REPOSITORY TESTS
    // ==========================================

    @Test
    void shouldCreateUser() {

        BusinessUnit businessUnit =
            createBusinessUnit();

        User user = createUser(
            "Test",
            "Employee",
            businessUnit
        );

        UUID userId = user.getId();

        entityManager.clear();

        User savedUser =
            userRepository.findById(userId)
                .orElseThrow();

        assertThat(savedUser.getId())
            .isNotNull();

        assertThat(savedUser.getFirstName())
            .isEqualTo("Test");

        assertThat(savedUser.getLastName())
            .isEqualTo("Employee");

        assertThat(savedUser.getEmail())
            .endsWith("@example.com");

        assertThat(savedUser.isActive())
            .isTrue();

        assertThat(savedUser.getCreatedAt())
            .isNotNull();

        assertThat(savedUser.getUpdatedAt())
            .isNotNull();

        assertThat(savedUser.getBusinessUnit().getId())
            .isEqualTo(businessUnit.getId());
    }


    @Test
    void shouldFindUserByEmailIgnoringCase() {

        User user = createUser(
            "Test",
            "Employee",
            createBusinessUnit()
        );

        UUID userId = user.getId();

        String uppercaseEmail =
            user.getEmail().toUpperCase(Locale.ROOT);

        entityManager.clear();

        User foundUser =
            userRepository.findByEmailIgnoreCase(
                uppercaseEmail
            ).orElseThrow();

        assertThat(foundUser.getId())
            .isEqualTo(userId);
    }


    @Test
    void shouldDetectExistingEmail() {

        User user = createUser(
            "Test",
            "Employee",
            createBusinessUnit()
        );

        boolean exists =
            userRepository.existsByEmailIgnoreCase(
                user.getEmail()
                    .toUpperCase(Locale.ROOT)
            );

        assertThat(exists).isTrue();

        assertThat(
            userRepository.existsByEmailIgnoreCase(
                UUID.randomUUID() + "@example.com"
            )
        ).isFalse();
    }


    @Test
    void shouldExcludeCurrentUserFromDuplicateEmailCheck() {

        BusinessUnit businessUnit =
            createBusinessUnit();

        User firstUser = createUser(
            "First",
            "Employee",
            businessUnit
        );

        User secondUser = createUser(
            "Second",
            "Employee",
            businessUnit
        );

        assertThat(
            userRepository
                .existsByEmailIgnoreCaseAndIdNot(
                    firstUser.getEmail(),
                    firstUser.getId()
                )
        ).isFalse();

        assertThat(
            userRepository
                .existsByEmailIgnoreCaseAndIdNot(
                    firstUser.getEmail(),
                    secondUser.getId()
                )
        ).isTrue();
    }


    @Test
    void shouldUpdateUser() {

        User user = createUser(
            "Test",
            "Employee",
            createBusinessUnit()
        );

        UUID userId = user.getId();

        user.setFirstName("Updated");

        user.setPosition(
            "Test Senior Software Developer"
        );

        userRepository.saveAndFlush(user);

        entityManager.clear();

        User updatedUser =
            userRepository.findById(userId)
                .orElseThrow();

        assertThat(updatedUser.getFirstName())
            .isEqualTo("Updated");

        assertThat(updatedUser.getPosition())
            .isEqualTo(
                "Test Senior Software Developer"
            );
    }


    @Test
    void shouldAssignMultipleRolesToUser() {

        User user = createUser(
            "Test",
            "Employee",
            createBusinessUnit()
        );

        user.addRole(getRole("HR"));

        user.addRole(getRole("APPROVER"));

        userRepository.saveAndFlush(user);

        UUID userId = user.getId();

        entityManager.clear();

        User savedUser =
            userRepository.findByIdWithDetails(userId)
                .orElseThrow();

        assertThat(savedUser.getRoles())
            .extracting(Role::getName)
            .containsExactlyInAnyOrder(
                "HR",
                "APPROVER"
            );
    }


    @Test
    void shouldRemoveRoleFromUser() {

        User user = createUser(
            "Test",
            "Employee",
            createBusinessUnit()
        );

        Role hrRole = getRole("HR");

        Role approverRole = getRole("APPROVER");

        user.addRole(hrRole);

        user.addRole(approverRole);

        userRepository.saveAndFlush(user);

        user.removeRole(approverRole);

        userRepository.saveAndFlush(user);

        UUID userId = user.getId();

        entityManager.clear();

        User updatedUser =
            userRepository.findByIdWithDetails(userId)
                .orElseThrow();

        assertThat(updatedUser.getRoles())
            .extracting(Role::getName)
            .containsExactly("HR");

        // Removing a user's assignment must not
        // delete the shared system role.

        assertThat(
            roleRepository.existsByName("APPROVER")
        ).isTrue();
    }


    @Test
    void shouldRetrieveActiveUsersOnly() {

        BusinessUnit businessUnit =
            createBusinessUnit();

        User activeUser = createUser(
            "Active",
            "Employee",
            businessUnit
        );

        User inactiveUser = createUser(
            "Inactive",
            "Employee",
            businessUnit
        );

        inactiveUser.setActive(false);

        userRepository.saveAndFlush(inactiveUser);

        List<User> users =
            userRepository
                .findByActiveTrueOrderByLastNameAscFirstNameAsc();

        assertThat(users)
            .extracting(User::getId)
            .contains(activeUser.getId())
            .doesNotContain(inactiveUser.getId());
    }


    @Test
    void shouldFindUsersByBusinessUnit() {

        BusinessUnit firstUnit =
            createBusinessUnit();

        BusinessUnit secondUnit =
            createBusinessUnit();

        User firstUser = createUser(
            "First",
            "Employee",
            firstUnit
        );

        User secondUser = createUser(
            "Second",
            "Employee",
            secondUnit
        );

        List<User> users =
            userRepository
                .findByBusinessUnit_IdOrderByLastNameAscFirstNameAsc(
                    firstUnit.getId()
                );

        assertThat(users)
            .extracting(User::getId)
            .containsExactly(firstUser.getId())
            .doesNotContain(secondUser.getId());
    }


    @Test
    void shouldFindActiveUsersByBusinessUnit() {

        BusinessUnit businessUnit =
            createBusinessUnit();

        User activeUser = createUser(
            "Active",
            "Employee",
            businessUnit
        );

        User inactiveUser = createUser(
            "Inactive",
            "Employee",
            businessUnit
        );

        inactiveUser.setActive(false);

        userRepository.saveAndFlush(inactiveUser);

        List<User> users =
            userRepository
                .findByBusinessUnit_IdAndActiveTrueOrderByLastNameAscFirstNameAsc(
                    businessUnit.getId()
                );

        assertThat(users)
            .extracting(User::getId)
            .containsExactly(activeUser.getId())
            .doesNotContain(inactiveUser.getId());
    }


    @Test
    void shouldFindActiveUsersByRole() {

        BusinessUnit businessUnit =
            createBusinessUnit();

        Role interviewerRole =
            getRole("INTERVIEWER");

        User activeUser = createUser(
            "Active",
            "Interviewer",
            businessUnit
        );

        activeUser.addRole(interviewerRole);

        userRepository.saveAndFlush(activeUser);

        User inactiveUser = createUser(
            "Inactive",
            "Interviewer",
            businessUnit
        );

        inactiveUser.addRole(interviewerRole);

        inactiveUser.setActive(false);

        userRepository.saveAndFlush(inactiveUser);

        User otherUser = createUser(
            "Other",
            "Employee",
            businessUnit
        );

        List<User> interviewers =
            userRepository
                .findDistinctByRoles_NameAndActiveTrueOrderByLastNameAscFirstNameAsc(
                    "INTERVIEWER"
                );

        assertThat(interviewers)
            .extracting(User::getId)
            .contains(activeUser.getId())
            .doesNotContain(
                inactiveUser.getId(),
                otherUser.getId()
            );
    }


    @Test
    void shouldSearchActiveUsers() {

        BusinessUnit businessUnit =
            createBusinessUnit();

        String keyword =
            "TestSearch-" + UUID.randomUUID();

        User matchingUser = createUser(
            keyword,
            "Employee",
            businessUnit
        );

        User inactiveUser = createUser(
            keyword,
            "Inactive",
            businessUnit
        );

        inactiveUser.setActive(false);

        userRepository.saveAndFlush(inactiveUser);

        List<User> results =
            userRepository.searchActiveUsers(
                keyword.toLowerCase(Locale.ROOT)
            );

        assertThat(results)
            .extracting(User::getId)
            .containsExactly(matchingUser.getId())
            .doesNotContain(inactiveUser.getId());
    }


    @Test
    void shouldRetrieveUserWithDetails() {

        BusinessUnit businessUnit =
            createBusinessUnit();

        User user = createUser(
            "Test",
            "Employee",
            businessUnit
        );

        user.addRole(getRole("HR"));

        userRepository.saveAndFlush(user);

        UUID userId = user.getId();

        entityManager.clear();

        User foundUser =
            userRepository.findByIdWithDetails(userId)
                .orElseThrow();

        // Detach the entity to verify that the
        // requested relationships were loaded.

        entityManager.detach(foundUser);

        assertThat(foundUser.getFullName())
            .isEqualTo("Test Employee");

        assertThat(foundUser.getBusinessUnit().getName())
            .isEqualTo("Test Development Unit");

        assertThat(foundUser.getRoles())
            .extracting(Role::getName)
            .containsExactly("HR");
    }
}