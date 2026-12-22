package TalentMatchAI.organization.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record BusinessUnitRequest(

        @NotBlank(message = "Business unit code is required")
        @Size(
                max = 50,
                message = "Business unit code must not exceed 50 characters"
        )
        String code,

        @NotBlank(message = "Business unit name is required")
        @Size(
                max = 150,
                message = "Business unit name must not exceed 150 characters"
        )
        String name,

        String description

) {
}