
package TalentMatchAI.ai.dto;

import java.util.List;

public record ResumeAnalysisResponse(
        List<CriterionEvaluation> evaluations,
        List<String> warnings
) {
}
