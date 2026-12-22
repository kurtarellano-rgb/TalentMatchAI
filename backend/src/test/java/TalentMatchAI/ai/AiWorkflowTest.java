
package TalentMatchAI.ai;

import TalentMatchAI.ai.dto.JobRequirement;
import TalentMatchAI.ai.dto.RequirementAnalysisRequest;
import TalentMatchAI.ai.dto.RequirementAnalysisResponse;
import TalentMatchAI.ai.dto.ResumeAnalysisRequest;
import TalentMatchAI.ai.dto.ResumeAnalysisResponse;
import TalentMatchAI.ai.dto.CriterionEvaluation;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import tools.jackson.databind.ObjectMapper;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AiWorkflowTest {

    private GeminiService geminiService;
    private RequirementAnalyzer requirementAnalyzer;
    private ResumeAnalyzer resumeAnalyzer;

    @BeforeEach
    void setUp() {

        geminiService = mock(GeminiService.class);

        PromptBuilder promptBuilder =
                new PromptBuilder();

        AiResponseParser responseParser =
                new AiResponseParser(new ObjectMapper());

        requirementAnalyzer = new RequirementAnalyzer(
                promptBuilder,
                geminiService,
                responseParser
        );

        resumeAnalyzer = new ResumeAnalyzer(
                promptBuilder,
                geminiService,
                responseParser
        );
    }

    @Test
    void shouldCompleteAiAnalysisWorkflow() {

        // STEP 1: Fictional HR requirement document

        String documentText = """
            Position: Junior Software Developer

            Applicants must have knowledge of Java.
            Applicants must have knowledge of MySQL.
            Experience with Spring Boot is preferred.
            """;

        // STEP 2: Simulated requirement response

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
                        "description": "Spring Boot experience",
                        "type": "PREFERRED",
                        "sourceEvidence":
                            "Experience with Spring Boot is preferred."
                    }
                ],
                "warnings": []
            }
            """;

        // STEP 3: Simulated resume evidence response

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

        // STEP 4: Configure simulated AI responses

        when(geminiService.generateResponse(anyString()))
                .thenReturn(requirementJson)
                .thenReturn(resumeJson);

        // STEP 5: Analyze the HR requirement document

        RequirementAnalysisResponse requirementResult =
                requirementAnalyzer.analyzeRequirements(
                    new RequirementAnalysisRequest(documentText)
                );

        assertEquals(
                "Junior Software Developer",
                requirementResult.jobTitle()
        );

        assertEquals(
                3,
                requirementResult.requirements().size()
        );

        System.out.println(
                "[PASS] Requirement document analysis"
        );

        // STEP 6: Simulate HR approval for this test only

        List<JobRequirement> approvedRequirements =
                List.copyOf(requirementResult.requirements());

        // STEP 7: Fictional applicant resume

        String resumeText = """
            Completed Java programming coursework.
            Developed a project using MySQL.
            """;

        ResumeAnalysisRequest resumeRequest =
                new ResumeAnalysisRequest(
                        resumeText,
                        approvedRequirements
                );

        // STEP 8: Analyze resume evidence

        ResumeAnalysisResponse resumeResult =
                resumeAnalyzer.analyzeResume(resumeRequest);

        assertEquals(
                3,
                resumeResult.evaluations().size()
        );

        assertEquals(
                "Completed Java programming coursework.",
                resumeResult.evaluations().get(0).evidence()
        );

        assertEquals(
                "Developed a project using MySQL.",
                resumeResult.evaluations().get(1).evidence()
        );

        assertNull(
                resumeResult.evaluations().get(2).evidence()
        );

        // STEP 9: Verify human review safeguards

        for (CriterionEvaluation evaluation :
                resumeResult.evaluations()) {

            assertNull(evaluation.status());
        }

        // STEP 10: Verify both simulated AI calls

        verify(geminiService, times(2))
                .generateResponse(anyString());

        System.out.println(
                "[PASS] Resume evidence analysis"
        );

        System.out.println(
                "[PASS] Human review safeguards"
        );

        // STEP 11: Display workflow results

        System.out.println(
                "\n===== TALENTMATCH AI WORKFLOW ====="
        );

        System.out.println(
                "Job Title: " + requirementResult.jobTitle()
        );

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

        System.out.println(
                "\n===== AI WORKFLOW TEST PASSED ====="
        );
    }
}
