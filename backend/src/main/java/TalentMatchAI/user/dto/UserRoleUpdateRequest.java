package TalentMatchAI.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.Set;

public record UserRoleUpdateRequest(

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
}