package TalentMatchAI.work;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import TalentMatchAI.ai.*;
import TalentMatchAI.common.exception.InvalidRequestException;
import java.nio.file.*;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest(properties = "app.signup-code=testing-invitation-123456789")
@AutoConfigureMockMvc
@Transactional
class WorkspaceTest {
  @Autowired MockMvc mvc;
  @Autowired Intake intake;
  @Autowired ObjectMapper json;
  private final String email = UUID.randomUUID() + "@example.invalid";
  private final String signup =
      """
      {"firstName":"Test","lastName":"HR","email":"%s","password":"strong test passphrase","invitation":"testing-invitation-123456789"}
      """
          .formatted(email);

  private MockHttpSession signIn() throws Exception {
    mvc.perform(
            post("/api/auth/register").with(csrf()).contentType("application/json").content(signup))
        .andExpect(status().isOk());
    return (MockHttpSession)
        mvc.perform(
                post("/api/auth/login")
                    .with(csrf())
                    .contentType("application/json")
                    .content(
                        "{\"email\":\"" + email + "\",\"password\":\"strong test passphrase\"}"))
            .andExpect(status().isOk())
            .andReturn()
            .getRequest()
            .getSession();
  }

  @Test
  void requiresSignupCodeAndCsrf() throws Exception {
    mvc.perform(post("/api/auth/register").contentType("application/json").content(signup))
        .andExpect(status().isForbidden());
    mvc.perform(
            post("/api/auth/register")
                .with(csrf())
                .contentType("application/json")
                .content(signup.replace("123456789", "BAD")))
        .andExpect(status().isBadRequest());
    mvc.perform(get("/api/work")).andExpect(status().isUnauthorized());
  }

  @Test
  void roleFreeSessionSurvivesReloadAndEndsOnLogout() throws Exception {
    var session = signIn();
    mvc.perform(get("/api/auth/me").session(session))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.email").value(email));
    mvc.perform(get("/api/work").session(session)).andExpect(status().isOk());
    mvc.perform(post("/api/auth/logout").session(session).with(csrf()))
        .andExpect(status().isNoContent());
    assertTrue(session.isInvalid());
  }

  @Test
  void rejectsDuplicateSignup() throws Exception {
    signIn();
    mvc.perform(
            post("/api/auth/register").with(csrf()).contentType("application/json").content(signup))
        .andExpect(status().isConflict());
  }

  @Test
  void importSavesEditableFields() throws Exception {
    var session = signIn();
    var file = sample("Example-Resume.docx");
    String raw =
        mvc.perform(multipart("/api/work/resume").file(file).session(session).with(csrf()))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();
    UUID id = json.readValue(raw, UUID.class);
    mvc.perform(
            post("/api/work/applicants?id=" + id + "&revision=1")
                .session(session)
                .with(csrf())
                .contentType("application/json")
                .content("{\"name\":\"Corrected Name\"}"))
        .andExpect(status().isOk());
    mvc.perform(
            post("/api/work/applicants?id=" + id + "&revision=1")
                .session(session)
                .with(csrf())
                .contentType("application/json")
                .content("{\"name\":\"Stale Name\"}"))
        .andExpect(status().isConflict());
  }

  @Test
  void readsSyntheticDocuments() throws Exception {
    assertEquals(
        "Java Developer",
        intake.vacancy(Documents.read(sample("Example-RRF.xlsx"), true)).resource().get("title"));
    for (String ext : new String[] {"pdf", "docx"})
      assertEquals(
          "Jordan Example",
          intake.profile(Documents.read(sample("Example-Resume." + ext), false)).name());
  }

  @Test
  void rejectsCorruptPdf() {
    assertThrows(
        InvalidRequestException.class,
        () ->
            Documents.read(
                new MockMultipartFile("file", "bad.pdf", "application/pdf", new byte[] {1}),
                false));
  }

  @Test
  void parsesFencedProviderJson() {
    var stub = new Intake(p -> "```json\n{\"name\":\"Example\"}\n```", null, json);
    assertEquals("Example", stub.profile("Name: Example").name());
  }

  private MockMultipartFile sample(String name) throws Exception {
    return new MockMultipartFile(
        "file",
        name,
        "application/octet-stream",
        Files.readAllBytes(Path.of("..", "samples", name)));
  }
}
