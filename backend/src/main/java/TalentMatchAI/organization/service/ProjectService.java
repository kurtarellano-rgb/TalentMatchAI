package TalentMatchAI.organization.service;

import TalentMatchAI.common.exception.DuplicateResourceException;
import TalentMatchAI.common.exception.ResourceNotFoundException;
import TalentMatchAI.organization.dto.ProjectRequest;
import TalentMatchAI.organization.dto.ProjectResponse;
import TalentMatchAI.organization.entity.BusinessUnit;
import TalentMatchAI.organization.entity.Project;
import TalentMatchAI.organization.repository.BusinessUnitRepository;
import TalentMatchAI.organization.repository.ProjectRepository;
import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class ProjectService {

    private final ProjectRepository projectRepository;

    private final BusinessUnitRepository businessUnitRepository;

    private final TalentMatchAI.work.Audit audit;

    public ProjectService(
            TalentMatchAI.work.Audit audit,
            ProjectRepository projectRepository,
            BusinessUnitRepository businessUnitRepository
    ) {
        this.audit=audit;
        this.projectRepository = projectRepository;
        this.businessUnitRepository = businessUnitRepository;
    }

    public List<ProjectResponse> getAllProjects() {

        return projectRepository.findAllByOrderByNameAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<ProjectResponse> getActiveProjects() {

        return projectRepository
                .findByBusinessUnit_ActiveTrueAndActiveTrueOrderByNameAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<ProjectResponse> getProjectsByBusinessUnit(
            UUID businessUnitId
    ) {

        findBusinessUnit(businessUnitId);

        return projectRepository
                .findByBusinessUnit_IdOrderByNameAsc(businessUnitId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<ProjectResponse> getActiveProjectsByBusinessUnit(
            UUID businessUnitId
    ) {

        findBusinessUnit(businessUnitId);

        return projectRepository
                .findByBusinessUnit_IdAndBusinessUnit_ActiveTrueAndActiveTrueOrderByNameAsc(
                        businessUnitId
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public ProjectResponse getProjectById(UUID id) {

        Project project = findProject(id);

        return toResponse(project);
    }

    @PreAuthorize("isAuthenticated()")
    @Transactional
    public ProjectResponse createProject(ProjectRequest request) {

        BusinessUnit businessUnit =
                findActiveBusinessUnit(request.businessUnitId());

        String name = request.name().strip();

        if (projectRepository
                .existsByBusinessUnit_IdAndNameIgnoreCase(
                        businessUnit.getId(),
                        name
                )) {

            throw new DuplicateResourceException(
                    "Project already exists in this business unit: "
                            + name
            );
        }

        Project project = new Project(
                businessUnit,
                name,
                normalizeDescription(request.description())
        );

        Project savedProject =
                projectRepository.saveAndFlush(project);

        audit.directory("Project created",savedProject.getId());
        return toResponse(savedProject);
    }

    @PreAuthorize("isAuthenticated()")
    @Transactional
    public ProjectResponse updateProject(
            UUID id,
            ProjectRequest request
    ) {

        Project project = findProject(id);

        BusinessUnit businessUnit =
                findActiveBusinessUnit(request.businessUnitId());

        String name = request.name().strip();

        if (projectRepository
                .existsByBusinessUnit_IdAndNameIgnoreCaseAndIdNot(
                        businessUnit.getId(),
                        name,
                        id
                )) {

            throw new DuplicateResourceException(
                    "Project already exists in this business unit: "
                            + name
            );
        }

        project.setBusinessUnit(businessUnit);
        project.setName(name);

        project.setDescription(
                normalizeDescription(request.description())
        );

        Project updatedProject =
                projectRepository.saveAndFlush(project);

        audit.directory("Project updated",updatedProject.getId());
        return toResponse(updatedProject);
    }

    @PreAuthorize("isAuthenticated()")
    @Transactional
    public ProjectResponse updateActiveStatus(
            UUID id,
            boolean active
    ) {

        Project project = findProject(id);

        if (active && !project.getBusinessUnit().isActive()) {

            throw new IllegalStateException(
                    "Cannot activate a project under an inactive business unit"
            );
        }

        project.setActive(active);

        Project updatedProject =
                projectRepository.saveAndFlush(project);

        audit.directory("Project updated",updatedProject.getId());
        return toResponse(updatedProject);
    }

    private Project findProject(UUID id) {

        return projectRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Project not found: " + id
                        )
                );
    }

    private BusinessUnit findBusinessUnit(UUID id) {

        return businessUnitRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Business unit not found: " + id
                        )
                );
    }

    private BusinessUnit findActiveBusinessUnit(UUID id) {

        BusinessUnit businessUnit = findBusinessUnit(id);

        if (!businessUnit.isActive()) {

            throw new IllegalStateException(
                    "Business unit is inactive: " + id
            );
        }

        return businessUnit;
    }

    private String normalizeDescription(String description) {

        if (description == null || description.isBlank()) {
            return null;
        }

        return description.strip();
    }

    private ProjectResponse toResponse(Project project) {

        return new ProjectResponse(
                project.getId(),
                project.getBusinessUnit().getId(),
                project.getBusinessUnit().getName(),
                project.getName(),
                project.getDescription(),
                project.isActive(),
                project.getCreatedAt(),
                project.getUpdatedAt()
        );
    }
}