package TalentMatchAI.work;

import TalentMatchAI.ai.dto.JobRequirement;
import TalentMatchAI.ai.enums.RequirementType;
import TalentMatchAI.common.exception.*;
import TalentMatchAI.security.CustomUserDetails;
import java.time.LocalDate;
import java.util.*;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/api/work")
public class Workspace {
  private final JdbcTemplate db;
  private final TransactionTemplate tx;
  private final Intake intake;
  private final ObjectMapper json;

  public Workspace(JdbcTemplate db, TransactionTemplate tx, Intake intake, ObjectMapper json) {
    this.db = db;
    this.tx = tx;
    this.intake = intake;
    this.json = json;
  }

  private void log(CustomUserDetails user, String action, UUID target) {
    db.update(
        "insert into activity(actor,action,target) values(?,?,?)",
        user.getUserId(),
        action,
        target);
  }

  private void changed(int count) {
    if (count != 1)
      throw new DuplicateResourceException(
          "Record changed or unavailable. Refresh and check the latest version.");
  }

  private static void check(boolean ok, String message) {
    if (!ok) throw new InvalidRequestException(message);
  }

  private static String clean(String value) {
    return Objects.toString(value, "").strip();
  }

  private List<?> rows(String sql) {
    return db.query(
        "select row_to_json(r)::text from (" + sql + ") r",
        (rs, i) -> json.readTree(rs.getString(1)));
  }

  @GetMapping
  @Transactional(readOnly = true)
  public Map<String, Object> workspace() {
    return Map.of(
        "live",
        intake.live(),
        "people",
        rows(
            "select id, first_name||' '||last_name as name,email from users where is_active order"
                + " by name"),
        "vacancies",
        rows("select * from vacancies order by updated_at desc"),
        "applicants",
        rows("select * from applicants order by updated_at desc"),
        "applications",
        rows("select * from applications order by updated_at desc"),
        "activity",
        rows(
            """
            select a.*,u.email from activity a join users u on a.actor=u.id
            order by a.id desc limit 500
            """));
  }

  @PostMapping("/extract")
  public Intake.Rrf extract(@RequestParam MultipartFile file) {
    return intake.vacancy(Documents.read(file, true));
  }

  public record Vacancy(UUID id, int revision, String state, Map<String, Object> details) {}

  private static List<JobRequirement> criteria(Map<String, Object> data) {
    var result = new ArrayList<JobRequirement>();
    for (String key : List.of("mandatory", "preferred")) {
      if (!(data.get(key) instanceof List<?> list)) continue;
      for (Object entry : list) {
        String description =
            entry instanceof Map<?, ?> m && m.get("description") instanceof String s
                ? s.strip()
                : "";
        if (key.equals("mandatory"))
          check(!description.isEmpty(), "Complete every mandatory qualification.");
        if (description.isEmpty()) continue;
        result.add(
            new JobRequirement(
                "REQ-" + (result.size() + 1),
                description,
                key.equals("mandatory") ? RequirementType.REQUIRED : RequirementType.PREFERRED,
                description));
      }
    }
    check(
        result.stream().anyMatch(r -> r.type() == RequirementType.REQUIRED),
        "Include a required qualification.");
    return result;
  }

  @PostMapping("/vacancies")
  @Transactional
  public Vacancy save(@RequestBody Vacancy v, @AuthenticationPrincipal CustomUserDetails user) {
    var data = v.details();
    check(
        data != null && data.get("resource") instanceof Map && data.get("request") instanceof Map,
        "Missing vacancy information.");
    var res = (Map<?, ?>) data.get("resource");
    var req = (Map<?, ?>) data.get("request");
    String title = Objects.toString(res.get("title"), "").strip();
    check("Draft".equals(v.state()) || "Open".equals(v.state()), "Invalid state.");
    for (String key : List.of("salary", "classification", "tracking"))
      check(data.get(key) instanceof Map, "Missing " + key);
    for (String key : List.of("mandatory", "preferred", "interviewers", "assignedPersonnel"))
      check(data.get(key) instanceof List, "Missing " + key);
    if ("Open".equals(v.state())) {
      check(
          data.get("assignedPersonnel") instanceof List<?> assigned
              && assigned.stream().anyMatch(x -> x instanceof String who && !who.isBlank()),
          "Assign an HR owner.");
      var salary = (Map<?, ?>) data.get("salary");
      String min = Objects.toString(salary.get("min"), "");
      String max = Objects.toString(salary.get("max"), "");
      try {
        var low = min.isBlank() ? java.math.BigDecimal.ZERO : new java.math.BigDecimal(min);
        check(
            low.signum() >= 0
                && (max.isBlank() || low.compareTo(new java.math.BigDecimal(max)) <= 0),
            "Check compensation range.");
      } catch (NumberFormatException e) {
        throw new InvalidRequestException("Enter numeric compensation.");
      }
      for (String k :
          List.of(
              "requestedBy",
              "requestDate",
              "businessUnit",
              "projectName",
              "engagement",
              "sourcing"))
        check(!Objects.toString(req.get(k), "").isBlank(), "Required field missing: " + k);
      check(
          !title.isBlank() && res.get("practices") instanceof List<?> p && !p.isEmpty(),
          "Enter title and practice.");
      try {
        LocalDate.parse(req.get("requestDate").toString());
        LocalDate.parse(res.get("startDate").toString());
        if (Integer.parseInt(res.get("headcount").toString()) < 1)
          throw new IllegalArgumentException();
      } catch (Exception e) {
        throw new InvalidRequestException("Check dates and headcount.");
      }
      criteria(data);
    }
    String details = json.writeValueAsString(data);
    check(details.length() < 150000, "Vacancy details too long.");
    UUID id = v.id() == null ? UUID.randomUUID() : v.id();
    try {
      if (v.id() == null)
        db.update(
            "insert into vacancies(id,title,state,details,created_by) values(?,?,?,?::jsonb,?)",
            id,
            title,
            v.state(),
            details,
            user.getUserId());
      else
        changed(
            db.update(
                """
                update vacancies set title=?,state=?,details=?::jsonb,revision=revision+1,updated_at=now()
                where id=? and revision=? and state='Draft'
                """,
                title,
                v.state(),
                details,
                id,
                v.revision()));
    } catch (DuplicateKeyException e) {
      throw new DuplicateResourceException("Tracking number is already in use.");
    }
    log(user, "Draft".equals(v.state()) ? "Vacancy draft saved" : "Vacancy opened", id);
    return new Vacancy(id, v.id() == null ? 1 : v.revision() + 1, v.state(), data);
  }

  @PostMapping("/vacancies/{id}/state")
  @Transactional
  public void state(
      @PathVariable UUID id,
      @RequestParam String state,
      @RequestParam int revision,
      @AuthenticationPrincipal CustomUserDetails user) {
    check("Closed".equals(state) || "Open".equals(state), "Invalid state.");
    changed(
        db.update(
            """
            update vacancies set state=?,updated_at=now(),revision=revision+1
            where id=? and revision=? and state<>'Draft'
            """,
            state,
            id,
            revision));
    log(user, "Vacancy status · " + state, id);
  }

  @PostMapping("/resume")
  public UUID resume(
      @RequestParam MultipartFile file, @AuthenticationPrincipal CustomUserDetails user) {
    var p = intake.profile(Documents.read(file, false));
    return tx.execute(status -> insert(p, user, "Resume imported"));
  }

  private UUID insert(Intake.Profile p, CustomUserDetails user, String event) {
    UUID id = UUID.randomUUID();
    String name = clean(p.name());
    db.update(
        """
        insert into applicants(id,name,email,phone,skills,education,experience,created_by)
        values(?,?,?,?,?,?,?,?)
        """,
        id,
        name.isEmpty() ? "Name pending review" : name,
        clean(p.email()),
        clean(p.phone()),
        clean(p.skills()),
        clean(p.education()),
        clean(p.experience()),
        user.getUserId());
    log(user, event, id);
    return id;
  }

  @PostMapping("/applicants")
  @Transactional
  public UUID profile(
      @RequestParam(required = false) UUID id,
      @RequestParam(defaultValue = "0") int revision,
      @RequestBody Intake.Profile p,
      @AuthenticationPrincipal CustomUserDetails user) {
    check(!clean(p.name()).isBlank(), "Name is required.");
    if (id == null) return insert(p, user, "Applicant added");
    changed(
        db.update(
            """
            update applicants set name=?,email=?,phone=?,skills=?,education=?,experience=?,revision=revision+1,updated_at=now()
            where id=? and revision=?
            """,
            clean(p.name()),
            clean(p.email()),
            clean(p.phone()),
            clean(p.skills()),
            clean(p.education()),
            clean(p.experience()),
            id,
            revision));
    log(user, "Applicant edited", id);
    return id;
  }

  public record Link(UUID applicant, UUID vacancy, boolean screen) {}

  @PostMapping("/applications")
  public UUID apply(@RequestBody Link input, @AuthenticationPrincipal CustomUserDetails user) {
    var vacancy =
        db.queryForList(
            "select details::text from vacancies where id=? and state='Open'",
            String.class,
            input.vacancy());
    var people =
        db.queryForList(
            "select skills,education,experience,revision from applicants where id=?",
            input.applicant());
    check(vacancy.size() == 1 && people.size() == 1, "Choose an applicant and open vacancy.");
    var profile = people.getFirst();
    String text =
        profile.get("skills") + "\n" + profile.get("education") + "\n" + profile.get("experience");
    var requirements =
        criteria(
            json.readValue(
                vacancy.getFirst(),
                new tools.jackson.core.type.TypeReference<Map<String, Object>>() {}));
    var evidence = input.screen() ? intake.evidence(text, requirements) : List.of();
    return tx.execute(
        status -> {
          UUID id = UUID.randomUUID();
          check(
              !db.queryForList(
                      "select id from vacancies where id=? and state='Open' for share",
                      input.vacancy())
                  .isEmpty(),
              "Vacancy closed.");
          check(
              !db.queryForList(
                      "select id from applicants where id=? and revision=? for share",
                      input.applicant(),
                      profile.get("revision"))
                  .isEmpty(),
              "Applicant changed. Refresh first.");
          int count =
              db.update(
                  """
                  insert into applications(id,applicant_id,vacancy_id,evidence,created_by)
                  values(?,?,?,?::jsonb,?) on conflict do nothing
                  """,
                  id,
                  input.applicant(),
                  input.vacancy(),
                  json.writeValueAsString(evidence),
                  user.getUserId());
          if (count == 0) throw new DuplicateResourceException("Already applied to this vacancy.");
          log(
              user,
              input.screen()
                  ? "Application created with evidence"
                  : "Application created for manual review",
              id);
          return id;
        });
  }

  public record Review(int revision, String stage, String notes) {}

  @PostMapping("/applications/{id}")
  @Transactional
  public void review(
      @PathVariable UUID id,
      @RequestBody Review review,
      @AuthenticationPrincipal CustomUserDetails user) {
    check(
        List.of(
                "Pending review",
                "Shortlisted",
                "Interview",
                "Offered",
                "Hired",
                "Declined",
                "Withdrawn")
            .contains(clean(review.stage())),
        "Unknown stage.");
    changed(
        db.update(
            """
            update applications set stage=?,notes=?,revision=revision+1,updated_at=now()
            where id=? and revision=?
            """,
            review.stage(),
            clean(review.notes()),
            id,
            review.revision()));
    log(user, "HR review · " + review.stage(), id);
  }
}
