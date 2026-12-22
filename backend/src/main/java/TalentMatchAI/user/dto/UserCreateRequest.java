package TalentMatchAI.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.Set;
import java.util.UUID;

public record UserCreateRequest(

    @NotBlank(message = "First name is required")
    @Size(
        max = 100,
        message = "First name must not exceed 100 characters"
    )
    String firstName,

    @NotBlank(message = "Last name is required")
    @Size(
        max = 100,
        message = "Last name must not exceed 100 characters"
    )
    String lastName,

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email address")
    @Size(
        max = 255,
        message = "Email must not exceed 255 characters"
    )
    String email,

    @NotBlank(message = "Password is required")
    @Size(
        min = 15,
        max = 64,
        message = "Password must contain 15 to 64 characters"
    )
    String password,

    @Size(
        max = 150,
        message = "Position must not exceed 150 characters"
    )
    String position,

    UUID businessUnitId,

    @NotEmpty(message = "At least one role is required")
    @Size(
        max = 5,
        message = "A maximum of five roles is allowed"
    )
    Set<
        @NotBlank(message = "Role name must not be blank")
        @Size(max = 50)
        String
    > roles

) {

    @Override
    public String toString() {
        return "UserCreateRequest[REDACTED]";
    }
}