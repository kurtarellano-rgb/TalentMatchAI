package TalentMatchAI.ai;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;

@Service
@Profile("local")
public class MockAiService implements AiService {

    @Override
    public String generateResponse(String prompt) {

        if (prompt == null || prompt.isBlank()) {
            throw new IllegalArgumentException(
                "Prompt must not be empty."
            );
        }

        return """
            {
                "jobTitle": null,
                "requirements": [],
                "evaluations": [],
                "warnings": [
                    "Local mock mode: No actual AI analysis performed."
                ]
            }
            """;
    }
}