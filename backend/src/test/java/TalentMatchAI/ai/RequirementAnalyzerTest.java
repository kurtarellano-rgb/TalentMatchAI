
package TalentMatchAI.ai;

import TalentMatchAI.ai.dto.RequirementAnalysisRequest;
import TalentMatchAI.ai.dto.RequirementAnalysisResponse;
import TalentMatchAI.ai.enums.RequirementType;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import tools.jackson.databind.ObjectMapper;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class RequirementAnalyzerTest {

    private GeminiService geminiService;
    private RequirementAnalyzer analyzer;

    private final String documentText =
            "Applicants must have knowledge of Java.";

    private final String validJson = """
        {
            "jobTitle": "Software Developer",
            "requirements": [
                {
                    "criterionId": "REQ-001",
                    "description": "Knowledge of Java",
                    "type": "REQUIRED",
                    "sourceEvidence":
                        "Applicants must have knowledge of Java."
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

        analyzer = new RequirementAnalyzer(
                promptBuilder,
                geminiService,
                responseParser
        );
    }

    @Test
    void shouldExtractValidRequirements() {

        when(geminiService.generateResponse(anyString()))
                .thenReturn(validJson);

        RequirementAnalysisResponse result =
                analyzer.analyzeRequirements(
                    new RequirementAnalysisRequest(documentText)
                );

        assertEquals("Software Developer", result.jobTitle());

        assertEquals(1, result.requirements().size());

        assertEquals(
                "REQ-001",
                result.requirements().get(0).criterionId()
        );

        assertEquals(
                RequirementType.REQUIRED,
                result.requirements().get(0).type()
        );

        verify(geminiService, times(1))
                .generateResponse(anyString());
    }

    @Test
    void shouldRejectEmptyDocument() {

        assertThrows(
                IllegalArgumentException.class,
                () -> analyzer.analyzeRequirements(
                    new RequirementAnalysisRequest("")
                )
        );

        verifyNoInteractions(geminiService);
    }

    @Test
    void shouldRejectFabricatedEvidence() {

        String invalidJson = validJson.replace(
                "Applicants must have knowledge of Java.",
                "Applicants must have five years of experience."
        );

        when(geminiService.generateResponse(anyString()))
                .thenReturn(invalidJson);

        assertThrows(
                IllegalArgumentException.class,
                () -> analyzer.analyzeRequirements(
                    new RequirementAnalysisRequest(documentText)
                )
        );
    }

    @Test
    void shouldRejectDuplicateCriterionIds() {

        String duplicateJson = """
            {
                "jobTitle": "Software Developer",
                "requirements": [
                    {
                        "criterionId": "REQ-001",
                        "description": "Knowledge of Java",
                        "type": "REQUIRED",
                        "sourceEvidence":
                            "Applicants must have knowledge of Java."
                    },
                    {
                        "criterionId": "REQ-001",
                        "description": "Java programming",
                        "type": "REQUIRED",
                        "sourceEvidence":
                            "Applicants must have knowledge of Java."
                    }
                ],
                "warnings": []
            }
            """;

        when(geminiService.generateResponse(anyString()))
                .thenReturn(duplicateJson);

        assertThrows(
                IllegalArgumentException.class,
                () -> analyzer.analyzeRequirements(
                    new RequirementAnalysisRequest(documentText)
                )
        );
    }
}
