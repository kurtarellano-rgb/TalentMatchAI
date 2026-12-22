
package TalentMatchAI.ai;

import TalentMatchAI.ai.dto.JobRequirement;
import TalentMatchAI.ai.dto.ResumeAnalysisRequest;
import TalentMatchAI.ai.dto.ResumeAnalysisResponse;
import TalentMatchAI.ai.enums.RequirementType;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import tools.jackson.databind.ObjectMapper;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ResumeAnalyzerTest {

    private GeminiService geminiService;
    private ResumeAnalyzer analyzer;
    private ResumeAnalysisRequest request;

    private final String validJson = """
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
                    "evidence": null,
                    "explanation":
                        "No MySQL information was found."
                }
            ],
            "warnings": []
        }
        """;

    @BeforeEach
    void setUp() {

        geminiService = mock(GeminiService.class);

        PromptBuilder promptBuilder =
                new PromptBuilder();

        AiResponseParser responseParser =
                new AiResponseParser(new ObjectMapper());

        analyzer = new ResumeAnalyzer(
                promptBuilder,
                geminiService,
                responseParser
        );

        List<JobRequirement> requirements = List.of(

            new JobRequirement(
                "REQ-001",
                "Knowledge of Java",
                RequirementType.REQUIRED,
                "Applicants must know Java."
            ),

            new JobRequirement(
                "REQ-002",
                "Knowledge of MySQL",
                RequirementType.PREFERRED,
                "MySQL knowledge is preferred."
            )
        );

        request = new ResumeAnalysisRequest(
                "Completed Java programming coursework.",
                requirements
        );
    }

    @Test
    void shouldReturnValidResumeEvidence() {

        when(geminiService.generateResponse(anyString()))
                .thenReturn(validJson);

        ResumeAnalysisResponse result =
                analyzer.analyzeResume(request);

        assertEquals(2, result.evaluations().size());

        assertEquals(
                "REQ-001",
                result.evaluations().get(0).criterionId()
        );

        assertEquals(
                "Completed Java programming coursework.",
                result.evaluations().get(0).evidence()
        );

        assertNull(result.evaluations().get(0).status());

        assertNull(result.evaluations().get(1).evidence());

        assertNull(result.evaluations().get(1).status());
    }

    @Test
    void shouldRejectEmptyResume() {

        ResumeAnalysisRequest invalidRequest =
                new ResumeAnalysisRequest(
                    "",
                    request.approvedRequirements()
                );

        assertThrows(
                IllegalArgumentException.class,
                () -> analyzer.analyzeResume(invalidRequest)
        );

        verifyNoInteractions(geminiService);
    }

    @Test
    void shouldRejectEmptyRequirements() {

        ResumeAnalysisRequest invalidRequest =
                new ResumeAnalysisRequest(
                    request.resumeText(),
                    List.of()
                );

        assertThrows(
                IllegalArgumentException.class,
                () -> analyzer.analyzeResume(invalidRequest)
        );

        verifyNoInteractions(geminiService);
    }

    @Test
    void shouldRejectUnknownCriterion() {

        String invalidJson =
                validJson.replace("REQ-002", "REQ-999");

        when(geminiService.generateResponse(anyString()))
                .thenReturn(invalidJson);

        assertThrows(
                IllegalArgumentException.class,
                () -> analyzer.analyzeResume(request)
        );
    }

    @Test
    void shouldRejectDuplicateCriterion() {

        String invalidJson =
                validJson.replace("REQ-002", "REQ-001");

        when(geminiService.generateResponse(anyString()))
                .thenReturn(invalidJson);

        assertThrows(
                IllegalArgumentException.class,
                () -> analyzer.analyzeResume(request)
        );
    }

    @Test
    void shouldRejectMissingCriterion() {

        String incompleteJson = """
            {
                "evaluations": [
                    {
                        "criterionId": "REQ-001",
                        "status": null,
                        "evidence":
                            "Completed Java programming coursework.",
                        "explanation":
                            "The resume mentions Java coursework."
                    }
                ],
                "warnings": []
            }
            """;

        when(geminiService.generateResponse(anyString()))
                .thenReturn(incompleteJson);

        assertThrows(
                IllegalArgumentException.class,
                () -> analyzer.analyzeResume(request)
        );
    }

    @Test
    void shouldRejectFabricatedEvidence() {

        String invalidJson = validJson.replace(
                "Completed Java programming coursework.",
                "Worked as a Java developer for five years."
        );

        when(geminiService.generateResponse(anyString()))
                .thenReturn(invalidJson);

        assertThrows(
                IllegalArgumentException.class,
                () -> analyzer.analyzeResume(request)
        );
    }

    @Test
    void shouldRejectAiAssignedStatus() {

        String invalidJson = validJson.replace(
                "\"status\": null",
                "\"status\": \"MET\""
        );

        when(geminiService.generateResponse(anyString()))
                .thenReturn(invalidJson);

        assertThrows(
                IllegalArgumentException.class,
                () -> analyzer.analyzeResume(request)
        );
    }
}
