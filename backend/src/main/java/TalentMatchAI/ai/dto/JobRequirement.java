
package TalentMatchAI.ai.dto;

import TalentMatchAI.ai.enums.RequirementType;

public record JobRequirement(
        String criterionId,
        String description,
        RequirementType type,
        String sourceEvidence
) {
}
