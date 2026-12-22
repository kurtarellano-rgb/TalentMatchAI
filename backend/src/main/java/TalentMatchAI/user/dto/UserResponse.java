package TalentMatchAI.user.dto;

import java.time.Instant;
import java.util.Set;
import java.util.UUID;

public record UserResponse(

    UUID id,

    String firstName,

    String lastName,

    String fullName,

    String email,

    String position,

    UUID businessUnitId,

    String businessUnitName,

    Set<String> roles,

    boolean active,

    Instant createdAt,

    Instant updatedAt

) {
}