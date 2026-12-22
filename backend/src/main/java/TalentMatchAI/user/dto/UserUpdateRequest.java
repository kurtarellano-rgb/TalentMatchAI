package TalentMatchAI.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record UserUpdateRequest(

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

    @Size(
        max = 150,
        message = "Position must not exceed 150 characters"
    )
    String position,

    UUID businessUnitId

) {
}