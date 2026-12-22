package TalentMatchAI.user.dto;

import java.util.UUID;

public record EmployeeDirectoryResponse(

    UUID id,

    String fullName,

    String position,

    UUID businessUnitId,

    String businessUnitName

) {
}