package TalentMatchAI.organization.repository;

import TalentMatchAI.organization.entity.BusinessUnit;
import TalentMatchAI.organization.entity.Project;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityManager;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("local")
@Transactional
class OrganizationRepositoryTest {

    @Autowired
    private BusinessUnitRepository businessUnitRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private EntityManager entityManager;

    // Helper method for creating test business units
    private BusinessUnit createBusinessUnit() {

        String code = "TEST-" + UUID.randomUUID();

        BusinessUnit businessUnit = new BusinessUnit(
                code,
                "Test Development Unit",
                "Temporary integration test record"
        );

        return businessUnitRepository.saveAndFlush(
                businessUnit
        );
    }

    // Test 1: Create a business unit
    @Test
    void shouldCreateBusinessUnit() {

        BusinessUnit saved = createBusinessUnit();

        assertNotNull(saved.getId());
        assertNotNull(saved.getCreatedAt());
        assertNotNull(saved.getUpdatedAt());
        assertTrue(saved.isActive());
    }

    // Test 2: Find a business unit by code
    @Test
    void shouldFindBusinessUnitByCode() {

        BusinessUnit saved = createBusinessUnit();

        entityManager.clear();

        Optional<BusinessUnit> result =
                businessUnitRepository
                        .findByCodeIgnoreCase(
                                saved.getCode().toLowerCase(
                                        java.util.Locale.ROOT
                                )
                        );

        assertTrue(result.isPresent());

        assertEquals(
                saved.getId(),
                result.get().getId()
        );
    }

    // Test 3: Check whether a code exists
    @Test
    void shouldDetectExistingBusinessUnitCode() {

        BusinessUnit saved = createBusinessUnit();

        boolean exists =
                businessUnitRepository
                        .existsByCodeIgnoreCase(
                                saved.getCode()
                        );

        assertTrue(exists);
    }

    // Test 4: Retrieve active business units
    @Test
    void shouldRetrieveActiveBusinessUnitsOnly() {

        BusinessUnit activeUnit = createBusinessUnit();

        BusinessUnit inactiveUnit = createBusinessUnit();

        inactiveUnit.setActive(false);

        businessUnitRepository.saveAndFlush(
                inactiveUnit
        );

        entityManager.clear();

        List<BusinessUnit> results =
                businessUnitRepository
                        .findByActiveTrueOrderByNameAsc();

        assertTrue(
                results.stream().anyMatch(
                        unit -> unit.getId().equals(
                                activeUnit.getId()
                        )
                )
        );

        assertFalse(
                results.stream().anyMatch(
                        unit -> unit.getId().equals(
                                inactiveUnit.getId()
                        )
                )
        );
    }

    // Test 5: Create a project
    @Test
    void shouldCreateProject() {

        BusinessUnit businessUnit = createBusinessUnit();

        Project project = new Project(
                businessUnit,
                "Test Web Development Project",
                "Temporary project record"
        );

        Project saved =
                projectRepository.saveAndFlush(project);

        UUID projectId = saved.getId();

        entityManager.clear();

        Project retrieved =
                projectRepository.findById(projectId)
                        .orElseThrow();

        assertNotNull(retrieved.getId());

        assertEquals(
                businessUnit.getId(),
                retrieved.getBusinessUnit().getId()
        );

        assertTrue(retrieved.isActive());
    }

    // Test 6: Find projects by business unit
    @Test
    void shouldFindProjectsByBusinessUnit() {

        BusinessUnit firstUnit = createBusinessUnit();

        BusinessUnit secondUnit = createBusinessUnit();

        projectRepository.save(
                new Project(
                        firstUnit,
                        "Project A",
                        "First project"
                )
        );

        projectRepository.save(
                new Project(
                        firstUnit,
                        "Project B",
                        "Second project"
                )
        );

        projectRepository.saveAndFlush(
                new Project(
                        secondUnit,
                        "Project C",
                        "Unrelated project"
                )
        );

        entityManager.clear();

        List<Project> results =
                projectRepository
                        .findByBusinessUnit_IdOrderByNameAsc(
                                firstUnit.getId()
                        );

        assertEquals(2, results.size());

        assertEquals(
                "Project A",
                results.get(0).getName()
        );

        assertEquals(
                "Project B",
                results.get(1).getName()
        );
    }

    // Test 7: Update a business unit
    @Test
    void shouldUpdateBusinessUnit() {

        BusinessUnit saved = createBusinessUnit();

        saved.setName("Updated Development Unit");

        businessUnitRepository.saveAndFlush(saved);

        entityManager.clear();

        BusinessUnit updated =
                businessUnitRepository
                        .findById(saved.getId())
                        .orElseThrow();

        assertEquals(
                "Updated Development Unit",
                updated.getName()
        );
    }

    // Test 8: Exclude inactive projects
    @Test
    void shouldRetrieveActiveProjectsOnly() {

        BusinessUnit businessUnit = createBusinessUnit();

        Project activeProject = new Project(
                businessUnit,
                "Active Project",
                "Available project"
        );

        Project inactiveProject = new Project(
                businessUnit,
                "Inactive Project",
                "Unavailable project"
        );

        inactiveProject.setActive(false);

        projectRepository.save(activeProject);

        projectRepository.saveAndFlush(
                inactiveProject
        );

        entityManager.clear();

        List<Project> results =
                projectRepository
                    .findByBusinessUnit_IdAndBusinessUnit_ActiveTrueAndActiveTrueOrderByNameAsc(
                            businessUnit.getId()
                    );

        assertEquals(1, results.size());

        assertEquals(
                "Active Project",
                results.get(0).getName()
        );
    }
}