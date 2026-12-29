
package TalentMatchAI.ai.dto;

import java.util.List;

public record ResumeAnalysisRequest(
        String resumeText,
        List<JobRequirement> approvedRequirements
) {
}
