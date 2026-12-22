package TalentMatchAI.ai;

import com.google.genai.Client;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

@Configuration
@Profile("live")
public class GeminiConfig {

    @Bean
    public Client geminiClient() {

        String apiKey = System.getenv("GOOGLE_API_KEY");

        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException(
                "GOOGLE_API_KEY environment variable is missing."
            );
        }

        return Client.builder()
                .apiKey(apiKey)
                .build();
    }
}