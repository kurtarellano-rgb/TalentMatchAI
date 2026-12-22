package TalentMatchAI.organization.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record ProjectRequest(

        @NotNull(message = "Business unit ID is required")
        UUID businessUnitId,

        @NotBlank(message = "Project name is required")
        @Size(
                max = 255,
                message = "Project name must not exceed 255 characters"
        )
        String name,

        String description

) {
}