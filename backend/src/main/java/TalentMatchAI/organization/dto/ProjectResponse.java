package TalentMatchAI.organization.dto;

import java.time.Instant;
import java.util.UUID;

public record ProjectResponse(

        UUID id,

        UUID businessUnitId,

        String businessUnitName,

        String name,

        String description,

        boolean active,

        Instant createdAt,

        Instant updatedAt

) {
}