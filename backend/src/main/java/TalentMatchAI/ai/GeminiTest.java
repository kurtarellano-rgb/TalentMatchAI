
package TalentMatchAI.ai;

import TalentMatchAI.ai.dto.RequirementAnalysisRequest;
import TalentMatchAI.ai.dto.RequirementAnalysisResponse;
import TalentMatchAI.ai.dto.ResumeAnalysisRequest;
import TalentMatchAI.ai.dto.ResumeAnalysisResponse;
import TalentMatchAI.ai.dto.JobRequirement;
import TalentMatchAI.ai.dto.CriterionEvaluation;

import org.springframework.boot.CommandLineRunner;
// import org.springframework.stereotype.Component;

// @Component
public class GeminiTest implements CommandLineRunner {

    private final PromptBuilder promptBuilder;
    private final AiResponseParser responseParser;

    public GeminiTest(
            PromptBuilder promptBuilder,
            AiResponseParser responseParser) {

        this.promptBuilder = promptBuilder;
        this.responseParser = responseParser;
    }

    @Override
    public void run(String... args) {

        System.out.println("\n===== TALENTMATCH AI TEST =====");

        // TEST 1: HR requirement document

        String requirementDocument = """
            Position: Junior Software Developer

            Applicants must have knowledge of Java.
            Applicants must have knowledge of MySQL.
            Experience with Spring Boot is preferred.
            """;

        RequirementAnalysisRequest requirementRequest =
                new RequirementAnalysisRequest(
                        requirementDocument
                );

        String requirementPrompt =
                promptBuilder.buildRequirementPrompt(
                        requirementRequest
                );

        check(
            requirementPrompt.contains(requirementDocument),
            "Requirement prompt"
        );

        // TEST 2: Simulated requirement response

        String requirementJson = """
            {
                "jobTitle": "Junior Software Developer",
                "requirements": [
                    {
                        "criterionId": "REQ-001",
                        "description": "Knowledge of Java",
                        "type": "REQUIRED",
                        "sourceEvidence":
                            "Applicants must have knowledge of Java."
                    },
                    {
                        "criterionId": "REQ-002",
                        "description": "Knowledge of MySQL",
                        "type": "REQUIRED",
                        "sourceEvidence":
                            "Applicants must have knowledge of MySQL."
                    },
                    {
                        "criterionId": "REQ-003",
                        "description": "Experience with Spring Boot",
                        "type": "PREFERRED",
                        "sourceEvidence":
                            "Experience with Spring Boot is preferred."
                    }
                ],
                "warnings": []
            }
            """;

        RequirementAnalysisResponse requirementResult =
                responseParser.parseRequirementResponse(
                        requirementJson
                );

        check(
            requirementResult.requirements().size() == 3,
            "Requirement response parsing"
        );

        System.out.println(
            "\nJob Title: " + requirementResult.jobTitle()
        );

        for (JobRequirement requirement :
                requirementResult.requirements()) {

            System.out.println(
                requirement.criterionId() + " | "
                + requirement.description() + " | "
                + requirement.type()
            );
        }

        // TEST 3: Applicant resume

        String resumeText = """
            Completed Java programming coursework.
            Developed a project using MySQL.
            """;

        ResumeAnalysisRequest resumeRequest =
                new ResumeAnalysisRequest(
                        resumeText,
                        requirementResult.requirements()
                );

        String resumePrompt =
                promptBuilder.buildResumePrompt(
                        resumeRequest
                );

        check(
            resumePrompt.contains(resumeText)
                && resumePrompt.contains("REQ-001")
                && resumePrompt.contains("REQ-002")
                && resumePrompt.contains("REQ-003"),
            "Resume prompt"
        );

        // TEST 4: Simulated resume response

        String resumeJson = """
            {
                "evaluations": [
                    {
                        "criterionId": "REQ-001",
                        "status": null,
                        "evidence":
                            "Completed Java programming coursework.",
                        "explanation":
                            "The resume mentions Java coursework."
                    },
                    {
                        "criterionId": "REQ-002",
                        "status": null,
                        "evidence":
                            "Developed a project using MySQL.",
                        "explanation":
                            "The resume mentions a MySQL project."
                    },
                    {
                        "criterionId": "REQ-003",
                        "status": null,
                        "evidence": null,
                        "explanation":
                            "No Spring Boot information was found."
                    }
                ],
                "warnings": [
                    "Spring Boot experience requires clarification."
                ]
            }
            """;

        ResumeAnalysisResponse resumeResult =
                responseParser.parseResumeResponse(
                        resumeJson
                );

        check(
            resumeResult.evaluations().size() == 3,
            "Resume response parsing"
        );

        System.out.println("\n===== RESUME EVIDENCE =====");

        for (CriterionEvaluation evaluation :
                resumeResult.evaluations()) {

            System.out.println(
                "\nCriterion: " + evaluation.criterionId()
            );

            System.out.println(
                "Evidence: " + evaluation.evidence()
            );

            System.out.println(
                "Explanation: " + evaluation.explanation()
            );

            System.out.println(
                "Status: Pending HR Review"
            );
        }

        // TEST 5: Invalid JSON

        expectFailure(
            () -> responseParser.parseRequirementResponse(
                "Invalid JSON"
            ),
            "Invalid JSON rejection"
        );

        // TEST 6: Empty response

        expectFailure(
            () -> responseParser.parseResumeResponse(""),
            "Empty response rejection"
        );

        System.out.println("\n===== ALL LOCAL TESTS PASSED =====");
    }

    private void check(
            boolean condition,
            String testName) {

        if (!condition) {
            throw new IllegalStateException(
                "[FAIL] " + testName
            );
        }

        System.out.println("[PASS] " + testName);
    }

    private void expectFailure(
            Runnable operation,
            String testName) {

        try {
            operation.run();

        } catch (IllegalArgumentException e) {

            System.out.println("[PASS] " + testName);
            return;
        }

        throw new IllegalStateException(
            "[FAIL] " + testName
        );
    }
}
