package TalentMatchAI.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email address")
    @Size(
        max = 255,
        message = "Email must not exceed 255 characters"
    )
    String email,

    @NotBlank(message = "Password is required")
    @Size(
        max = 64,
        message = "Invalid password length"
    )
    String password

) {

    @Override
    public String toString() {

        return "LoginRequest[REDACTED]";
    }
}