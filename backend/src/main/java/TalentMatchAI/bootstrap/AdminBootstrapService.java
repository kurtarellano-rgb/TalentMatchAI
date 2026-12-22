
package TalentMatchAI.bootstrap;

import TalentMatchAI.security.SecurityRoles;

import TalentMatchAI.user.dto.UserCreateRequest;
import TalentMatchAI.user.dto.UserResponse;

import TalentMatchAI.user.repository.UserRepository;

import TalentMatchAI.user.service.UserService;

import jakarta.validation.Validator;
import jakarta.validation.ConstraintViolation;

import org.springframework.context.annotation.Profile;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;
import java.util.stream.Collectors;


@Service
@Profile("local & !live")
public class AdminBootstrapService {

    private final UserRepository userRepository;

    private final UserService userService;

    private final Validator validator;


    public AdminBootstrapService(
        UserRepository userRepository,
        UserService userService,
        Validator validator
    ) {

        this.userRepository = userRepository;

        this.userService = userService;

        this.validator = validator;
    }


    // ==========================================
    // INITIALIZE FIRST ADMINISTRATOR
    // ==========================================

    @Transactional
    public boolean initializeAdministrator(
        String firstName,
        String lastName,
        String email,
        String password
    ) {

        // Bootstrap is allowed only when the
        // users table is empty.

        if (userRepository.count() > 0) {

            return false;
        }


        // Prepare administrator account request.

        UserCreateRequest request =
            new UserCreateRequest(

                firstName,

                lastName,

                email,

                password,

                "System Administrator",

                null,

                Set.of(SecurityRoles.ADMIN)
            );


        // Validate the request before account creation.

        Set<ConstraintViolation<UserCreateRequest>>
                violations = validator.validate(request);

    if (!violations.isEmpty()) {

    String validationErrors = violations.stream()

        .map(violation ->
            violation.getPropertyPath().toString()
            + ": "
            + violation.getMessage()
        )

        .sorted()

        .collect(Collectors.joining("; "));

    throw new IllegalStateException(
        "Administrator bootstrap validation failed: "
        + validationErrors
    );
}


        // Reuse the existing user creation service.

        UserResponse administrator =
            userService.createUser(request);


        // Verify the resulting account.

        if (!administrator.active()
                || !administrator.roles()
                    .contains(SecurityRoles.ADMIN)) {

            throw new IllegalStateException(
                "Administrator initialization failed"
            );
        }

        return true;
    }
}
