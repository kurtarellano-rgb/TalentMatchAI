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

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;

    private final BusinessUnitRepository businessUnitRepository;

    private final RoleService roleService;

    private final PasswordEncoder passwordEncoder;


    // Constructor dependency injection

    public UserService(
        UserRepository userRepository,
        BusinessUnitRepository businessUnitRepository,
        RoleService roleService,
        PasswordEncoder passwordEncoder
    ) {

        this.userRepository = userRepository;

        this.businessUnitRepository =
            businessUnitRepository;

        this.roleService = roleService;

        this.passwordEncoder = passwordEncoder;
    }


    // ==========================================
    // RETRIEVE USERS
    // ==========================================

    public List<UserResponse> getAllUsers() {

        return userRepository
            .findAllByOrderByLastNameAscFirstNameAsc()
            .stream()
            .map(this::toResponse)
            .toList();
    }


    public List<UserResponse> getActiveUsers() {

        return userRepository
            .findByActiveTrueOrderByLastNameAscFirstNameAsc()
            .stream()
            .map(this::toResponse)
            .toList();
    }


    public UserResponse getUserById(UUID id) {

        User user = findUser(id);

        return toResponse(user);
    }


    // ==========================================
    // CREATE USER
    // ==========================================

    @Transactional
    public UserResponse createUser(
        UserCreateRequest request
    ) {

        String email =
            normalizeEmail(request.email());

        if (userRepository.existsByEmailIgnoreCase(email)) {

            throw new DuplicateResourceException(
                "A user with this email already exists"
            );
        }

        validatePassword(request.password());

        BusinessUnit businessUnit =
            resolveBusinessUnit(
                request.businessUnitId()
            );

        Set<Role> roles =
            roleService.resolveRoles(
                request.roles()
            );

        String passwordHash =
            passwordEncoder.encode(
                request.password()
            );

        User user = new User(
            request.firstName().strip(),
            request.lastName().strip(),
            email,
            passwordHash,
            normalizeOptionalText(request.position()),
            businessUnit
        );

        roles.forEach(user::addRole);

        User savedUser =
            userRepository.saveAndFlush(user);

        return toResponse(savedUser);
    }


    // ==========================================
    // UPDATE USER INFORMATION
    // ==========================================

    @Transactional
    public UserResponse updateUser(
        UUID id,
        UserUpdateRequest request
    ) {

        User user = findUser(id);

        String email =
            normalizeEmail(request.email());

        if (userRepository
                .existsByEmailIgnoreCaseAndIdNot(
                    email,
                    id
                )) {

            throw new DuplicateResourceException(
                "A user with this email already exists"
            );
        }

        BusinessUnit businessUnit =
            resolveBusinessUnit(
                request.businessUnitId()
            );

        user.setFirstName(
            request.firstName().strip()
        );

        user.setLastName(
            request.lastName().strip()
        );

        user.setEmail(email);

        user.setPosition(
            normalizeOptionalText(
                request.position()
            )
        );

        user.setBusinessUnit(businessUnit);

        User updatedUser =
            userRepository.saveAndFlush(user);

        return toResponse(updatedUser);
    }


    // ==========================================
    // UPDATE USER ROLES
    // ==========================================

    @Transactional
    public UserResponse updateUserRoles(
        UUID id,
        UserRoleUpdateRequest request
    ) {

        User user = findUser(id);

        Set<Role> newRoles =
            roleService.resolveRoles(
                request.roles()
            );

        boolean currentlyAdmin =
            hasRole(user, "ADMIN");

        boolean willRemainAdmin =
            newRoles.stream()
                .anyMatch(role ->
                    role.getName().equals("ADMIN")
                );

        if (user.isActive()
                && currentlyAdmin
                && !willRemainAdmin) {

            ensureAnotherActiveAdminExists();
        }

        Set<Role> existingRoles =
            new HashSet<>(user.getRoles());

        existingRoles.forEach(user::removeRole);

        newRoles.forEach(user::addRole);

        User updatedUser =
            userRepository.saveAndFlush(user);

        return toResponse(updatedUser);
    }


    // ==========================================
    // ACTIVATE OR DEACTIVATE USER
    // ==========================================

    @Transactional
    public UserResponse updateActiveStatus(
        UUID id,
        boolean active
    ) {

        User user = findUser(id);

        if (user.isActive() == active) {

            return toResponse(user);
        }

        if (!active
                && user.isActive()
                && hasRole(user, "ADMIN")) {

            ensureAnotherActiveAdminExists();
        }

        if (active
                && user.getBusinessUnit() != null
                && !user.getBusinessUnit().isActive()) {

            throw new IllegalStateException(
                "Cannot activate a user assigned "
                    + "to an inactive business unit"
            );
        }

        user.setActive(active);

        User updatedUser =
            userRepository.saveAndFlush(user);

        return toResponse(updatedUser);
    }


    // ==========================================
    // EMPLOYEE DIRECTORY
    // ==========================================

    public List<EmployeeDirectoryResponse>
            getEmployeeDirectory(
                String keyword,
                String roleName,
                UUID businessUnitId
            ) {

        String normalizedRole =
            normalizeOptionalText(roleName);

        if (normalizedRole != null) {

            normalizedRole =
                normalizedRole.toUpperCase(Locale.ROOT);

            roleService.resolveRoles(
                Set.of(normalizedRole)
            );
        }

        List<User> users;

        if (keyword != null && !keyword.isBlank()) {

            users = userRepository.searchActiveUsers(
                keyword.strip()
            );

        } else if (normalizedRole != null) {

            users = userRepository
                .findDistinctByRoles_NameAndActiveTrueOrderByLastNameAscFirstNameAsc(
                    normalizedRole
                );

        } else if (businessUnitId != null) {

            users = userRepository
                .findByBusinessUnit_IdAndActiveTrueOrderByLastNameAscFirstNameAsc(
                    businessUnitId
                );

        } else {

            users = userRepository
                .findByActiveTrueOrderByLastNameAscFirstNameAsc();
        }

        final String requiredRole = normalizedRole;

        return users.stream()

            .filter(user ->
                requiredRole == null
                    || hasRole(user, requiredRole)
            )

            .filter(user ->
                businessUnitId == null
                    || (
                        user.getBusinessUnit() != null
                        && businessUnitId.equals(
                            user.getBusinessUnit().getId()
                        )
                    )
            )

            .filter(user ->
                user.getBusinessUnit() == null
                    || user.getBusinessUnit().isActive()
            )

            .map(this::toDirectoryResponse)

            .toList();
    }


    // ==========================================
    // PRIVATE HELPER METHODS
    // ==========================================

    private User findUser(UUID id) {

        return userRepository.findByIdWithDetails(id)
            .orElseThrow(() ->
                new ResourceNotFoundException(
                    "User not found: " + id
                )
            );
    }


    private BusinessUnit resolveBusinessUnit(
        UUID businessUnitId
    ) {

        if (businessUnitId == null) {

            return null;
        }

        BusinessUnit businessUnit =
            businessUnitRepository
                .findById(businessUnitId)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Business unit not found: "
                            + businessUnitId
                    )
                );

        if (!businessUnit.isActive()) {

            throw new IllegalStateException(
                "Cannot assign a user "
                    + "to an inactive business unit"
            );
        }

        return businessUnit;
    }


    private boolean hasRole(
        User user,
        String roleName
    ) {

        return user.getRoles()
            .stream()
            .anyMatch(role ->
                role.getName().equals(roleName)
            );
    }


    private void ensureAnotherActiveAdminExists() {

        long activeAdminCount =
            userRepository
                .countDistinctByRoles_NameAndActiveTrue(
                    "ADMIN"
                );

        if (activeAdminCount <= 1) {

            throw new IllegalStateException(
                "Cannot remove or deactivate "
                    + "the last active administrator"
            );
        }
    }


    private void validatePassword(String password) {

        if (password == null || password.isBlank()) {

            throw new InvalidRequestException(
                "Password is required"
            );
        }

        if (password.length() < 15
                || password.length() > 64) {

            throw new InvalidRequestException(
                "Password must contain "
                    + "15 to 64 characters"
            );
        }

        int passwordBytes =
            password.getBytes(
                StandardCharsets.UTF_8
            ).length;

        if (passwordBytes > 72) {

            throw new InvalidRequestException(
                "Password exceeds the supported "
                    + "72-byte limit"
            );
        }
    }


    private String normalizeEmail(String email) {

        if (email == null || email.isBlank()) {

            throw new InvalidRequestException(
                "Email is required"
            );
        }

        return email.strip()
            .toLowerCase(Locale.ROOT);
    }


    private String normalizeOptionalText(
        String value
    ) {

        if (value == null || value.isBlank()) {

            return null;
        }

        return value.strip();
    }


    // ==========================================
    // ENTITY TO DTO MAPPING
    // ==========================================

    private UserResponse toResponse(User user) {

        BusinessUnit businessUnit =
            user.getBusinessUnit();

        Set<String> roleNames =
            user.getRoles()
                .stream()
                .map(Role::getName)
                .collect(Collectors.toUnmodifiableSet());

        return new UserResponse(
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

            roleNames,
            user.isActive(),
            user.getCreatedAt(),
            user.getUpdatedAt()
        );
    }


    private EmployeeDirectoryResponse
            toDirectoryResponse(User user) {

        BusinessUnit businessUnit =
            user.getBusinessUnit();

        return new EmployeeDirectoryResponse(
            user.getId(),
            user.getFullName(),
            user.getPosition(),

            businessUnit != null
                ? businessUnit.getId()
                : null,

            businessUnit != null
                ? businessUnit.getName()
                : null
        );
    }
}