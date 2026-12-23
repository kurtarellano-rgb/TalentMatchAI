
package TalentMatchAI.ai;

import TalentMatchAI.ai.dto.JobRequirement;
import TalentMatchAI.ai.dto.RequirementAnalysisRequest;
import TalentMatchAI.ai.dto.RequirementAnalysisResponse;

import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.Set;

@Service
public class RequirementAnalyzer {

    private final PromptBuilder promptBuilder;
    private final GeminiService geminiService;
    private final AiResponseParser responseParser;

    public RequirementAnalyzer(
            PromptBuilder promptBuilder,
            GeminiService geminiService,
            AiResponseParser responseParser) {

        this.promptBuilder = promptBuilder;
        this.geminiService = geminiService;
        this.responseParser = responseParser;
    }

    public RequirementAnalysisResponse analyzeRequirements(
            RequirementAnalysisRequest request) {

        if (request == null
                || request.documentText() == null
                || request.documentText().isBlank()) {

            throw new IllegalArgumentException(
                "Requirement document must not be empty."
            );
        }

        String prompt =
                promptBuilder.buildRequirementPrompt(request);

        String response =
                geminiService.generateResponse(prompt);

        RequirementAnalysisResponse result =
                responseParser.parseRequirementResponse(response);

        validateRequirements(result, request.documentText());

        return result;
    }

    private void validateRequirements(
            RequirementAnalysisResponse result,
            String documentText) {

        Set<String> criterionIds = new HashSet<>();

        for (JobRequirement requirement : result.requirements()) {

            if (requirement == null
                    || requirement.criterionId() == null
                    || requirement.criterionId().isBlank()
                    || requirement.description() == null
                    || requirement.description().isBlank()
                    || requirement.type() == null
                    || requirement.sourceEvidence() == null
                    || requirement.sourceEvidence().isBlank()) {

                throw new IllegalArgumentException(
                    "AI returned an incomplete requirement."
                );
            }

            if (!criterionIds.add(requirement.criterionId())) {

                throw new IllegalArgumentException(
                    "Duplicate criterion ID: "
                    + requirement.criterionId()
                );
            }

            if (!documentText.contains(
                    requirement.sourceEvidence())) {

                throw new IllegalArgumentException(
                    "Requirement evidence was not found "
                    + "in the original document."
                );
            }
        }
    }
}
