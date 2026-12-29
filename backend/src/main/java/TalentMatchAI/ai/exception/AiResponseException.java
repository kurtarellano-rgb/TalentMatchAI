
package TalentMatchAI.ai.exception;

public class AiResponseException
        extends IllegalArgumentException {

    public AiResponseException(String message) {
        super(message);
    }

    public AiResponseException(
            String message,
            Throwable cause) {

        super(message, cause);
    }
}
