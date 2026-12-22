package TalentMatchAI.common.dto;

import jakarta.validation.constraints.NotNull;

public record ActiveStatusRequest(

        @NotNull(message = "Active status is required")
        Boolean active

) {
}