package TalentMatchAI.organization.repository;

import TalentMatchAI.organization.entity.BusinessUnit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BusinessUnitRepository
        extends JpaRepository<BusinessUnit, UUID> {

    Optional<BusinessUnit> findByCodeIgnoreCase(String code);

    boolean existsByCodeIgnoreCase(String code);

    boolean existsByCodeIgnoreCaseAndIdNot(
            String code,
            UUID id
    );

    List<BusinessUnit> findAllByOrderByNameAsc();

    List<BusinessUnit> findByActiveTrueOrderByNameAsc();

    List<BusinessUnit>
    findByNameContainingIgnoreCaseOrderByNameAsc(String name);
}