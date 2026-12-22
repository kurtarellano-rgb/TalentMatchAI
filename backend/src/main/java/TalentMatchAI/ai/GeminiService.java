
package TalentMatchAI.ai;

import TalentMatchAI.ai.exception.AiServiceException;
import TalentMatchAI.ai.exception.AiResponseException;

import com.google.genai.Client;
import com.google.genai.types.GenerateContentResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class GeminiService {

    private final Client client;
    private final String model;

    public GeminiService(
            Client client,
            @Value("${gemini.model}") String model) {

        this.client = client;
        this.model = model;
    }

    public String generateResponse(String prompt) {

        if (prompt == null || prompt.isBlank()) {

            throw new IllegalArgumentException(
                "Prompt must not be empty."
            );
        }

        String responseText;

        try {

            GenerateContentResponse response =
                    client.models.generateContent(
                        model,
                        prompt,
                        null
                    );

            responseText =
                    response == null ? null : response.text();

        } catch (RuntimeException e) {

            throw new AiServiceException(
                "The AI service could not complete the request.",
                e
            );
        }

        if (responseText == null
                || responseText.isBlank()) {

            throw new AiResponseException(
                "The AI service returned an empty response."
            );
        }

        return responseText;
    }
}
