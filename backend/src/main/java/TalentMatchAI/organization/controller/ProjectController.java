package TalentMatchAI.organization.controller;

import TalentMatchAI.common.dto.ActiveStatusRequest;
import TalentMatchAI.organization.dto.ProjectRequest;
import TalentMatchAI.organization.dto.ProjectResponse;
import TalentMatchAI.organization.service.ProjectService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public ResponseEntity<List<ProjectResponse>>
    getProjects(

            @RequestParam(
                    name = "businessUnitId",
                    required = false
            )
            UUID businessUnitId,

            @RequestParam(
                    name = "activeOnly",
                    defaultValue = "false"
            )
            boolean activeOnly

    ) {

        List<ProjectResponse> responses;

        if (businessUnitId != null) {

            responses = activeOnly

                    ? projectService.getActiveProjectsByBusinessUnit(
                            businessUnitId
                    )

                    : projectService.getProjectsByBusinessUnit(
                            businessUnitId
                    );

        } else {

            responses = activeOnly

                    ? projectService.getActiveProjects()

                    : projectService.getAllProjects();
        }

        return ResponseEntity.ok(responses);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectResponse>
    getProjectById(

            @PathVariable("id") UUID id

    ) {

        ProjectResponse response =
                projectService.getProjectById(id);

        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<ProjectResponse>
    createProject(

            @Valid @RequestBody ProjectRequest request

    ) {

        ProjectResponse response =
                projectService.createProject(request);

        URI location = URI.create(
                "/api/projects/" + response.id()
        );

        return ResponseEntity
                .created(location)
                .body(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProjectResponse>
    updateProject(

            @PathVariable("id") UUID id,

            @Valid @RequestBody ProjectRequest request

    ) {

        ProjectResponse response =
                projectService.updateProject(id, request);

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ProjectResponse>
    updateActiveStatus(

            @PathVariable("id") UUID id,

            @Valid @RequestBody ActiveStatusRequest request

    ) {

        ProjectResponse response =
                projectService.updateActiveStatus(
                        id,
                        request.active()
                );

        return ResponseEntity.ok(response);
    }
}