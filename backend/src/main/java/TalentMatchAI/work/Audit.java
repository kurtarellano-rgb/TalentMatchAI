package TalentMatchAI.work;

import TalentMatchAI.security.CustomUserDetails;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class Audit {
  private final JdbcTemplate db;

  public Audit(JdbcTemplate db) {
    this.db = db;
  }

  public void directory(String action, UUID id) {
    var auth = SecurityContextHolder.getContext().getAuthentication();
    if (auth != null && auth.getPrincipal() instanceof CustomUserDetails user) {
      db.update(
          "insert into activity(actor,action,target) values(?,?,?)", user.getUserId(), action, id);
    }
  }
}
