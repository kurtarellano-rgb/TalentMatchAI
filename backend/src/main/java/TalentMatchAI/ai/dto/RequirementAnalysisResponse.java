
package TalentMatchAI.ai.dto;

import java.util.List;

public record RequirementAnalysisResponse(
        String jobTitle,
        List<JobRequirement> requirements,
        List<String> warnings
) {
}
