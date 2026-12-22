
package TalentMatchAI.ai;

import TalentMatchAI.ai.dto.JobRequirement;
import TalentMatchAI.ai.dto.CriterionEvaluation;
import TalentMatchAI.ai.dto.ResumeAnalysisRequest;
import TalentMatchAI.ai.dto.ResumeAnalysisResponse;

import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.Set;

@Service
public class ResumeAnalyzer {

    private final PromptBuilder promptBuilder;
    private final GeminiService geminiService;
    private final AiResponseParser responseParser;

    public ResumeAnalyzer(
            PromptBuilder promptBuilder,
            GeminiService geminiService,
            AiResponseParser responseParser) {

        this.promptBuilder = promptBuilder;
        this.geminiService = geminiService;
        this.responseParser = responseParser;
    }

    public ResumeAnalysisResponse analyzeResume(
            ResumeAnalysisRequest request) {

        validateRequest(request);

        String prompt =
                promptBuilder.buildResumePrompt(request);

        String response =
                geminiService.generateResponse(prompt);

        ResumeAnalysisResponse result =
                responseParser.parseResumeResponse(response);

        validateEvaluations(result, request);

        return result;
    }

    private void validateRequest(
            ResumeAnalysisRequest request) {

        if (request == null
                || request.resumeText() == null
                || request.resumeText().isBlank()) {

            throw new IllegalArgumentException(
                "Resume text must not be empty."
            );
        }

        if (request.approvedRequirements() == null
                || request.approvedRequirements().isEmpty()) {

            throw new IllegalArgumentException(
                "Approved requirements must not be empty."
            );
        }

        Set<String> criterionIds = new HashSet<>();

        for (JobRequirement requirement :
                request.approvedRequirements()) {

            if (requirement == null
                    || requirement.criterionId() == null
                    || requirement.criterionId().isBlank()
                    || requirement.description() == null
                    || requirement.description().isBlank()
                    || requirement.type() == null) {

                throw new IllegalArgumentException(
                    "Invalid approved requirement."
                );
            }

            if (!criterionIds.add(
                    requirement.criterionId())) {

                throw new IllegalArgumentException(
                    "Duplicate approved criterion ID."
                );
            }
        }
    }

    private void validateEvaluations(
            ResumeAnalysisResponse result,
            ResumeAnalysisRequest request) {

        Set<String> approvedIds = new HashSet<>();
        Set<String> evaluatedIds = new HashSet<>();

        for (JobRequirement requirement :
                request.approvedRequirements()) {

            approvedIds.add(requirement.criterionId());
        }

        for (CriterionEvaluation evaluation :
                result.evaluations()) {

            if (evaluation == null
                    || evaluation.criterionId() == null) {

                throw new IllegalArgumentException(
                    "Invalid evidence entry."
                );
            }

            String criterionId = evaluation.criterionId();

            if (!approvedIds.contains(criterionId)) {

                throw new IllegalArgumentException(
                    "Unknown criterion ID: " + criterionId
                );
            }

            if (!evaluatedIds.add(criterionId)) {

                throw new IllegalArgumentException(
                    "Duplicate criterion ID: " + criterionId
                );
            }

            if (evaluation.status() != null) {

                throw new IllegalArgumentException(
                    "Status must remain pending HR review."
                );
            }

            if (evaluation.explanation() == null
                    || evaluation.explanation().isBlank()) {

                throw new IllegalArgumentException(
                    "Evidence explanation is missing."
                );
            }

            if (evaluation.evidence() != null) {

                if (evaluation.evidence().isBlank()
                        || !request.resumeText().contains(
                            evaluation.evidence())) {

                    throw new IllegalArgumentException(
                        "Evidence was not found in the resume."
                    );
                }
            }
        }

        if (!evaluatedIds.equals(approvedIds)) {

            throw new IllegalArgumentException(
                "AI response is missing approved criteria."
            );
        }
    }
}
