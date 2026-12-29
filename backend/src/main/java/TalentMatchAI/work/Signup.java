package TalentMatchAI.work;

import static java.nio.charset.StandardCharsets.UTF_8;

import TalentMatchAI.common.exception.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.MessageDigest;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
public class Signup {
  private final JdbcTemplate db;
  private final PasswordEncoder encoder;
  private final String code;

  public Signup(
      JdbcTemplate db, PasswordEncoder encoder, @Value("${app.signup-code}") String code) {
    this.db = db;
    this.encoder = encoder;
    this.code = code;
  }

  public record Registration(
      @NotBlank @Size(max = 100) String firstName,
      @NotBlank @Size(max = 100) String lastName,
      @NotBlank @Email @Size(max = 255) String email,
      @NotBlank @Size(min = 15, max = 64) String password,
      @NotBlank String invitation) {
    public String toString() {
      return "Registration[REDACTED]";
    }
  }

  @PostMapping("/api/auth/register")
  @Transactional
  public void register(@Valid @RequestBody Registration r) {
    if (code.isBlank() || code.length() < 20)
      throw new InvalidRequestException(
          "Registration disabled. Configure HR_SIGNUP_CODE with at least 20 characters.");
    if (!MessageDigest.isEqual(code.getBytes(UTF_8), r.invitation().getBytes(UTF_8)))
      throw new InvalidRequestException("Invalid HR signup code.");
    if (r.password().getBytes(UTF_8).length > 72)
      throw new InvalidRequestException("Password exceeds 72 UTF-8 bytes.");
    UUID id = UUID.randomUUID();
    int count =
        db.update(
            """
            insert into users(id,first_name,last_name,email,password_hash,position)
            values(?,?,?,?,?,'HR') on conflict do nothing
            """,
            id,
            r.firstName().strip(),
            r.lastName().strip(),
            r.email().strip().toLowerCase(Locale.ROOT),
            encoder.encode(r.password()));
    if (count == 0) throw new DuplicateResourceException("Email already registered.");
    db.update("insert into activity(actor,action,target) values(?,'Account created',?)", id, id);
  }
}
