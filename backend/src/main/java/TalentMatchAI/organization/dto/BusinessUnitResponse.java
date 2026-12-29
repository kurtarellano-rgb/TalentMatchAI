package TalentMatchAI.organization.dto;

import java.time.Instant;
import java.util.UUID;

public record BusinessUnitResponse(

        UUID id,

        String code,

        String name,

        String description,

        boolean active,

        Instant createdAt,

        Instant updatedAt

) {
}