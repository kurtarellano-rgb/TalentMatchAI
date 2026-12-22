package TalentMatchAI.auth.dto;

import java.util.Set;
import java.util.UUID;

public record AuthenticatedUserResponse(

    UUID id,

    String firstName,

    String lastName,

    String fullName,

    String email,

    String position,

    UUID businessUnitId,

    String businessUnitName,

    Set<String> roles

) {
}