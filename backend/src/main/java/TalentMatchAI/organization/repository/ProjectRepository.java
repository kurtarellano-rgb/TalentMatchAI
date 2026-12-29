package TalentMatchAI.organization.repository;

import TalentMatchAI.organization.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ProjectRepository
        extends JpaRepository<Project, UUID> {

    List<Project> findAllByOrderByNameAsc();

    List<Project> findByActiveTrueOrderByNameAsc();

    List<Project> findByBusinessUnit_IdOrderByNameAsc(
            UUID businessUnitId
    );

    List<Project>
    findByBusinessUnit_IdAndBusinessUnit_ActiveTrueAndActiveTrueOrderByNameAsc(
            UUID businessUnitId
    );

    boolean existsByBusinessUnit_IdAndNameIgnoreCase(
            UUID businessUnitId,
            String name
    );

    boolean existsByBusinessUnit_IdAndNameIgnoreCaseAndIdNot(
            UUID businessUnitId,
            String name,
            UUID id
    );

    List<Project>
    findByNameContainingIgnoreCaseOrderByNameAsc(String name);

    List<Project>
    findByBusinessUnit_ActiveTrueAndActiveTrueOrderByNameAsc();
}