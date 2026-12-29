
package TalentMatchAI.ai.dto;

import TalentMatchAI.ai.enums.CriterionStatus;

public record CriterionEvaluation(
        String criterionId,
        CriterionStatus status,
        String evidence,
        String explanation
) {
}
