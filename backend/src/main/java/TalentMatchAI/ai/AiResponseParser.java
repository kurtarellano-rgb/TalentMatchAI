package TalentMatchAI.ai;

import TalentMatchAI.ai.dto.RequirementAnalysisResponse;
import TalentMatchAI.ai.dto.ResumeAnalysisResponse;

import org.springframework.stereotype.Component;

import tools.jackson.databind.ObjectMapper;

@Component
public class AiResponseParser {

    private final ObjectMapper objectMapper;

    public AiResponseParser(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public RequirementAnalysisResponse parseRequirementResponse(
            String response) {

        RequirementAnalysisResponse result = parse(
                response,
                RequirementAnalysisResponse.class
        );

        if (result.requirements() == null
                || result.warnings() == null) {
            throw new IllegalArgumentException(
                "Incomplete requirement analysis response."
            );
        }

        return result;
    }

    public ResumeAnalysisResponse parseResumeResponse(
            String response) {

        ResumeAnalysisResponse result = parse(
                response,
                ResumeAnalysisResponse.class
        );

        if (result.evaluations() == null
                || result.warnings() == null) {
            throw new IllegalArgumentException(
                "Incomplete resume analysis response."
            );
        }

        return result;
    }

    private <T> T parse(
            String response,
            Class<T> responseType) {

        String cleanedResponse = cleanJsonResponse(response);

        try {
            T result = objectMapper.readValue(
                    cleanedResponse,
                    responseType
            );

            if (result == null) {
                throw new IllegalArgumentException(
                    "AI response contains no object."
                );
            }

            return result;

        } catch (Exception e) {
            throw new IllegalArgumentException(
                "Failed to parse AI response as "
                + responseType.getSimpleName(),
                e
            );
        }
    }

    private String cleanJsonResponse(String response) {

        if (response == null || response.isBlank()) {
            throw new IllegalArgumentException(
                "AI response must not be empty."
            );
        }

        String cleaned = response.strip();

        if (cleaned.startsWith("```json")
                && cleaned.endsWith("```")) {

            cleaned = cleaned.substring(
                    7, cleaned.length() - 3
            ).strip();

        } else if (cleaned.startsWith("```")
                && cleaned.endsWith("```")) {

            cleaned = cleaned.substring(
                    3, cleaned.length() - 3
            ).strip();
        }

        return cleaned;
    }
}
