package TalentMatchAI.organization.controller;

import TalentMatchAI.common.exception.DuplicateResourceException;
import TalentMatchAI.common.exception.ResourceNotFoundException;
import TalentMatchAI.organization.dto.ProjectRequest;
import TalentMatchAI.organization.dto.ProjectResponse;
import TalentMatchAI.organization.service.ProjectService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ProjectController.class)
class ProjectControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ProjectService projectService;

    private UUID projectId;

    private UUID businessUnitId;

    private ProjectResponse projectResponse;

    @BeforeEach
    void setUp() {

        projectId = UUID.randomUUID();

        businessUnitId = UUID.randomUUID();

        Instant now = Instant.now();

        projectResponse = new ProjectResponse(
                projectId,
                businessUnitId,
                "Development X",
                "Sample Project Here",
                "JavaScript development",
                true,
                now,
                now
        );
    }

    @Test
    void shouldRetrieveAllProjects() throws Exception {

        when(projectService.getAllProjects())
                .thenReturn(List.of(projectResponse));

        mockMvc.perform(get("/api/projects"))

                .andExpect(status().isOk())

                .andExpect(jsonPath("$[0].id")
                        .value(projectId.toString()))

                .andExpect(jsonPath("$[0].name")
                        .value("Sample Project Here"));

        verify(projectService).getAllProjects();
    }

    @Test
    void shouldRetrieveActiveProjects() throws Exception {

        when(projectService.getActiveProjects())
                .thenReturn(List.of(projectResponse));

        mockMvc.perform(
                        get("/api/projects")
                                .param("activeOnly", "true")
                )

                .andExpect(status().isOk())

                .andExpect(jsonPath("$[0].active").value(true));

        verify(projectService).getActiveProjects();
    }

    @Test
    void shouldRetrieveProjectsByBusinessUnit() throws Exception {

        when(projectService.getProjectsByBusinessUnit(businessUnitId))
                .thenReturn(List.of(projectResponse));

        mockMvc.perform(
                        get("/api/projects")
                                .param(
                                        "businessUnitId",
                                        businessUnitId.toString()
                                )
                )

                .andExpect(status().isOk())

                .andExpect(jsonPath("$[0].businessUnitId")
                        .value(businessUnitId.toString()));

        verify(projectService)
                .getProjectsByBusinessUnit(businessUnitId);
    }

    @Test
    void shouldRetrieveActiveProjectsByBusinessUnit()
            throws Exception {

        when(projectService.getActiveProjectsByBusinessUnit(
                businessUnitId
        )).thenReturn(List.of(projectResponse));

        mockMvc.perform(
                        get("/api/projects")
                                .param(
                                        "businessUnitId",
                                        businessUnitId.toString()
                                )
                                .param("activeOnly", "true")
                )

                .andExpect(status().isOk())

                .andExpect(jsonPath("$[0].businessUnitId")
                        .value(businessUnitId.toString()))

                .andExpect(jsonPath("$[0].active").value(true));

        verify(projectService)
                .getActiveProjectsByBusinessUnit(businessUnitId);
    }

    @Test
    void shouldRetrieveProjectById() throws Exception {

        when(projectService.getProjectById(projectId))
                .thenReturn(projectResponse);

        mockMvc.perform(
                        get("/api/projects/{id}", projectId)
                )

                .andExpect(status().isOk())

                .andExpect(jsonPath("$.id")
                        .value(projectId.toString()))

                .andExpect(jsonPath("$.businessUnitName")
                        .value("Development X"));
    }

    @Test
    void shouldCreateProject() throws Exception {

        when(projectService.createProject(any(ProjectRequest.class)))
                .thenReturn(projectResponse);

        String requestBody = """
                {
                    "businessUnitId": "%s",
                    "name": "Sample Project Here",
                    "description": "JavaScript development"
                }
                """.formatted(businessUnitId);

        mockMvc.perform(
                        post("/api/projects")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestBody)
                )

                .andExpect(status().isCreated())

                .andExpect(header().string(
                        "Location",
                        "/api/projects/" + projectId
                ))

                .andExpect(jsonPath("$.name")
                        .value("Sample Project Here"))

                .andExpect(jsonPath("$.businessUnitId")
                        .value(businessUnitId.toString()));

        verify(projectService)
                .createProject(any(ProjectRequest.class));
    }

    @Test
    void shouldRejectInvalidProject() throws Exception {

        String requestBody = """
                {
                    "name": "",
                    "description": "Invalid project"
                }
                """;

        mockMvc.perform(
                        post("/api/projects")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestBody)
                )

                .andExpect(status().isBadRequest())

                .andExpect(jsonPath("$.fieldErrors.businessUnitId")
                        .exists())

                .andExpect(jsonPath("$.fieldErrors.name")
                        .exists());

        verifyNoInteractions(projectService);
    }

    @Test
    void shouldRejectDuplicateProject() throws Exception {

        when(projectService.createProject(any(ProjectRequest.class)))
                .thenThrow(
                        new DuplicateResourceException(
                                "Project already exists"
                        )
                );

        String requestBody = """
                {
                    "businessUnitId": "%s",
                    "name": "Sample Project Here"
                }
                """.formatted(businessUnitId);

        mockMvc.perform(
                        post("/api/projects")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestBody)
                )

                .andExpect(status().isConflict())

                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void shouldRejectMissingBusinessUnit() throws Exception {

        when(projectService.createProject(any(ProjectRequest.class)))
                .thenThrow(
                        new ResourceNotFoundException(
                                "Business unit not found"
                        )
                );

        String requestBody = """
                {
                    "businessUnitId": "%s",
                    "name": "Sample Project Here"
                }
                """.formatted(businessUnitId);

        mockMvc.perform(
                        post("/api/projects")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestBody)
                )

                .andExpect(status().isNotFound())

                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void shouldReturnNotFoundForMissingProject() throws Exception {

        when(projectService.getProjectById(projectId))
                .thenThrow(
                        new ResourceNotFoundException(
                                "Project not found"
                        )
                );

        mockMvc.perform(
                        get("/api/projects/{id}", projectId)
                )

                .andExpect(status().isNotFound())

                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void shouldUpdateProject() throws Exception {

        ProjectResponse updatedResponse = new ProjectResponse(
                projectId,
                businessUnitId,
                "Development X",
                "Updated Project",
                "Updated description",
                true,
                Instant.now(),
                Instant.now()
        );

        when(projectService.updateProject(
                eq(projectId),
                any(ProjectRequest.class)
        )).thenReturn(updatedResponse);

        String requestBody = """
                {
                    "businessUnitId": "%s",
                    "name": "Updated Project",
                    "description": "Updated description"
                }
                """.formatted(businessUnitId);

        mockMvc.perform(
                        put("/api/projects/{id}", projectId)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestBody)
                )

                .andExpect(status().isOk())

                .andExpect(jsonPath("$.name")
                        .value("Updated Project"));
    }

    @Test
    void shouldDeactivateProject() throws Exception {

        ProjectResponse inactiveResponse = new ProjectResponse(
                projectId,
                businessUnitId,
                "Development X",
                "Sample Project Here",
                "JavaScript development",
                false,
                Instant.now(),
                Instant.now()
        );

        when(projectService.updateActiveStatus(projectId, false))
                .thenReturn(inactiveResponse);

        mockMvc.perform(
                        patch("/api/projects/{id}/status", projectId)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {
                                            "active": false
                                        }
                                        """)
                )

                .andExpect(status().isOk())

                .andExpect(jsonPath("$.active").value(false));

        verify(projectService)
                .updateActiveStatus(projectId, false);
    }

    @Test
    void shouldRejectActivationUnderInactiveBusinessUnit()
            throws Exception {

        when(projectService.updateActiveStatus(projectId, true))
                .thenThrow(
                        new IllegalStateException(
                                "Business unit is inactive"
                        )
                );

        mockMvc.perform(
                        patch("/api/projects/{id}/status", projectId)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {
                                            "active": true
                                        }
                                        """)
                )

                .andExpect(status().isConflict())

                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void shouldRejectMissingActiveStatus() throws Exception {

        mockMvc.perform(
                        patch("/api/projects/{id}/status", projectId)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{}")
                )

                .andExpect(status().isBadRequest())

                .andExpect(jsonPath("$.fieldErrors.active").exists());

        verifyNoInteractions(projectService);
    }

    @Test
    void shouldRejectInvalidBusinessUnitId() throws Exception {

        mockMvc.perform(
                        get("/api/projects")
                                .param(
                                        "businessUnitId",
                                        "invalid-uuid"
                                )
                )

                .andExpect(status().isBadRequest())

                .andExpect(jsonPath("$.status").value(400));

        verifyNoInteractions(projectService);
    }
}