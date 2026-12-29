package TalentMatchAI.organization.service;

import TalentMatchAI.common.exception.DuplicateResourceException;
import TalentMatchAI.common.exception.ResourceNotFoundException;
import TalentMatchAI.organization.dto.ProjectRequest;
import TalentMatchAI.organization.dto.ProjectResponse;
import TalentMatchAI.organization.entity.BusinessUnit;
import TalentMatchAI.organization.entity.Project;
import TalentMatchAI.organization.repository.BusinessUnitRepository;
import TalentMatchAI.organization.repository.ProjectRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProjectServiceTest {

    @Mock
    private ProjectRepository projectRepository;

    @Mock
    private BusinessUnitRepository businessUnitRepository;

    @Mock private TalentMatchAI.work.Audit audit;

    @InjectMocks
    private ProjectService projectService;

    private UUID businessUnitId;
    private UUID projectId;

    private BusinessUnit businessUnit;
    private Project project;

    @BeforeEach
    void setUp() {

        businessUnitId = UUID.randomUUID();
        projectId = UUID.randomUUID();

        businessUnit = mock(BusinessUnit.class);

        project = new Project(
                businessUnit,
                "Web Development Project",
                "Software development project"
        );
    }

    @Test
    void shouldCreateProject() {

        ProjectRequest request = new ProjectRequest(
                businessUnitId,
                "JavaScript Development",
                "Web application development"
        );

        when(businessUnitRepository.findById(businessUnitId))
                .thenReturn(Optional.of(businessUnit));

        when(businessUnit.isActive()).thenReturn(true);
        when(businessUnit.getId()).thenReturn(businessUnitId);
        when(businessUnit.getName()).thenReturn("Development X");

        when(projectRepository
                .existsByBusinessUnit_IdAndNameIgnoreCase(
                        businessUnitId,
                        "JavaScript Development"
                ))
                .thenReturn(false);

        when(projectRepository.saveAndFlush(any(Project.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        ProjectResponse response =
                projectService.createProject(request);

        assertEquals("JavaScript Development", response.name());
        assertEquals(businessUnitId, response.businessUnitId());
        assertEquals("Development X", response.businessUnitName());
        assertTrue(response.active());
    }

    @Test
    void shouldRejectMissingBusinessUnit() {

        ProjectRequest request = new ProjectRequest(
                businessUnitId,
                "New Project",
                null
        );

        when(businessUnitRepository.findById(businessUnitId))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> projectService.createProject(request)
        );

        verify(projectRepository, never())
                .saveAndFlush(any(Project.class));
    }

    @Test
    void shouldRejectInactiveBusinessUnit() {

        ProjectRequest request = new ProjectRequest(
                businessUnitId,
                "New Project",
                null
        );

        when(businessUnitRepository.findById(businessUnitId))
                .thenReturn(Optional.of(businessUnit));

        when(businessUnit.isActive()).thenReturn(false);

        assertThrows(
                IllegalStateException.class,
                () -> projectService.createProject(request)
        );

        verify(projectRepository, never())
                .saveAndFlush(any(Project.class));
    }

    @Test
    void shouldRejectDuplicateProjectName() {

        ProjectRequest request = new ProjectRequest(
                businessUnitId,
                "Web Development Project",
                null
        );

        when(businessUnitRepository.findById(businessUnitId))
                .thenReturn(Optional.of(businessUnit));

        when(businessUnit.isActive()).thenReturn(true);
        when(businessUnit.getId()).thenReturn(businessUnitId);

        when(projectRepository
                .existsByBusinessUnit_IdAndNameIgnoreCase(
                        businessUnitId,
                        "Web Development Project"
                ))
                .thenReturn(true);

        assertThrows(
                DuplicateResourceException.class,
                () -> projectService.createProject(request)
        );

        verify(projectRepository, never())
                .saveAndFlush(any(Project.class));
    }

    @Test
    void shouldRetrieveProjectById() {

        when(projectRepository.findById(projectId))
                .thenReturn(Optional.of(project));

        when(businessUnit.getId()).thenReturn(businessUnitId);
        when(businessUnit.getName()).thenReturn("Development X");

        ProjectResponse response =
                projectService.getProjectById(projectId);

        assertEquals("Web Development Project", response.name());
        assertEquals(businessUnitId, response.businessUnitId());
        assertEquals("Development X", response.businessUnitName());
    }

    @Test
    void shouldRejectMissingProject() {

        when(projectRepository.findById(projectId))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> projectService.getProjectById(projectId)
        );
    }

    @Test
    void shouldUpdateProject() {

        ProjectRequest request = new ProjectRequest(
                businessUnitId,
                "Updated Web Project",
                "Updated description"
        );

        when(projectRepository.findById(projectId))
                .thenReturn(Optional.of(project));

        when(businessUnitRepository.findById(businessUnitId))
                .thenReturn(Optional.of(businessUnit));

        when(businessUnit.isActive()).thenReturn(true);
        when(businessUnit.getId()).thenReturn(businessUnitId);
        when(businessUnit.getName()).thenReturn("Development X");

        when(projectRepository
                .existsByBusinessUnit_IdAndNameIgnoreCaseAndIdNot(
                        businessUnitId,
                        "Updated Web Project",
                        projectId
                ))
                .thenReturn(false);

        when(projectRepository.saveAndFlush(any(Project.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        ProjectResponse response =
                projectService.updateProject(projectId, request);

        assertEquals("Updated Web Project", response.name());
        assertEquals("Updated description", response.description());
    }

    @Test
    void shouldRejectDuplicateProjectDuringUpdate() {

        ProjectRequest request = new ProjectRequest(
                businessUnitId,
                "Existing Project",
                null
        );

        when(projectRepository.findById(projectId))
                .thenReturn(Optional.of(project));

        when(businessUnitRepository.findById(businessUnitId))
                .thenReturn(Optional.of(businessUnit));

        when(businessUnit.isActive()).thenReturn(true);
        when(businessUnit.getId()).thenReturn(businessUnitId);

        when(projectRepository
                .existsByBusinessUnit_IdAndNameIgnoreCaseAndIdNot(
                        businessUnitId,
                        "Existing Project",
                        projectId
                ))
                .thenReturn(true);

        assertThrows(
                DuplicateResourceException.class,
                () -> projectService.updateProject(projectId, request)
        );

        verify(projectRepository, never())
                .saveAndFlush(any(Project.class));
    }

    @Test
    void shouldRetrieveActiveProjectsByBusinessUnit() {

        when(businessUnitRepository.findById(businessUnitId))
                .thenReturn(Optional.of(businessUnit));

        when(businessUnit.getId()).thenReturn(businessUnitId);
        when(businessUnit.getName()).thenReturn("Development X");

        when(projectRepository
                .findByBusinessUnit_IdAndBusinessUnit_ActiveTrueAndActiveTrueOrderByNameAsc(
                        businessUnitId
                ))
                .thenReturn(List.of(project));

        List<ProjectResponse> responses =
                projectService.getActiveProjectsByBusinessUnit(
                        businessUnitId
                );

        assertEquals(1, responses.size());
        assertEquals(businessUnitId, responses.get(0).businessUnitId());
        assertTrue(responses.get(0).active());
    }

    @Test
    void shouldDeactivateProject() {

        when(projectRepository.findById(projectId))
                .thenReturn(Optional.of(project));

        when(businessUnit.getId()).thenReturn(businessUnitId);
        when(businessUnit.getName()).thenReturn("Development X");

        when(projectRepository.saveAndFlush(any(Project.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        ProjectResponse response =
                projectService.updateActiveStatus(projectId, false);

        assertFalse(response.active());
        assertFalse(project.isActive());
    }

    @Test
    void shouldRejectActivationUnderInactiveBusinessUnit() {

        project.setActive(false);

        when(projectRepository.findById(projectId))
                .thenReturn(Optional.of(project));

        when(businessUnit.isActive()).thenReturn(false);

        assertThrows(
                IllegalStateException.class,
                () -> projectService.updateActiveStatus(projectId, true)
        );

        verify(projectRepository, never())
                .saveAndFlush(any(Project.class));
    }

    @Test
    void shouldNormalizeProjectInput() {

        ProjectRequest request = new ProjectRequest(
                businessUnitId,
                "  JavaScript Development  ",
                "   "
        );

        when(businessUnitRepository.findById(businessUnitId))
                .thenReturn(Optional.of(businessUnit));

        when(businessUnit.isActive()).thenReturn(true);
        when(businessUnit.getId()).thenReturn(businessUnitId);
        when(businessUnit.getName()).thenReturn("Development X");

        when(projectRepository
                .existsByBusinessUnit_IdAndNameIgnoreCase(
                        businessUnitId,
                        "JavaScript Development"
                ))
                .thenReturn(false);

        when(projectRepository.saveAndFlush(any(Project.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        ProjectResponse response =
                projectService.createProject(request);

        assertEquals("JavaScript Development", response.name());
        assertNull(response.description());
    }
}