package TalentMatchAI.organization.service;

import TalentMatchAI.common.exception.DuplicateResourceException;
import TalentMatchAI.common.exception.ResourceNotFoundException;
import TalentMatchAI.organization.dto.BusinessUnitRequest;
import TalentMatchAI.organization.dto.BusinessUnitResponse;
import TalentMatchAI.organization.entity.BusinessUnit;
import TalentMatchAI.organization.repository.BusinessUnitRepository;
import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class BusinessUnitService {

    private final BusinessUnitRepository businessUnitRepository;

    public BusinessUnitService(
            BusinessUnitRepository businessUnitRepository
    ) {
        this.businessUnitRepository = businessUnitRepository;
    }

    public List<BusinessUnitResponse> getAllBusinessUnits() {

        return businessUnitRepository.findAllByOrderByNameAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<BusinessUnitResponse> getActiveBusinessUnits() {

        return businessUnitRepository.findByActiveTrueOrderByNameAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public BusinessUnitResponse getBusinessUnitById(UUID id) {

        BusinessUnit businessUnit = findBusinessUnit(id);

        return toResponse(businessUnit);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public BusinessUnitResponse createBusinessUnit(
            BusinessUnitRequest request
    ) {

        String code = request.code()
                .strip()
                .toUpperCase(Locale.ROOT);

        String name = request.name().strip();

        if (businessUnitRepository.existsByCodeIgnoreCase(code)) {

            throw new DuplicateResourceException(
                    "Business unit code already exists: " + code
            );
        }

        BusinessUnit businessUnit = new BusinessUnit(
                code,
                name,
                normalizeDescription(request.description())
        );

        BusinessUnit savedBusinessUnit =
                businessUnitRepository.saveAndFlush(businessUnit);

        return toResponse(savedBusinessUnit);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public BusinessUnitResponse updateBusinessUnit(
            UUID id,
            BusinessUnitRequest request
    ) {

        BusinessUnit businessUnit = findBusinessUnit(id);

        String code = request.code()
                .strip()
                .toUpperCase(Locale.ROOT);

        String name = request.name().strip();

        if (businessUnitRepository
                .existsByCodeIgnoreCaseAndIdNot(code, id)) {

            throw new DuplicateResourceException(
                    "Business unit code already exists: " + code
            );
        }

        businessUnit.setCode(code);
        businessUnit.setName(name);

        businessUnit.setDescription(
                normalizeDescription(request.description())
        );

        BusinessUnit updatedBusinessUnit =
                businessUnitRepository.saveAndFlush(businessUnit);

        return toResponse(updatedBusinessUnit);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public BusinessUnitResponse updateActiveStatus(
            UUID id,
            boolean active
    ) {

        BusinessUnit businessUnit = findBusinessUnit(id);

        businessUnit.setActive(active);

        BusinessUnit updatedBusinessUnit =
                businessUnitRepository.saveAndFlush(businessUnit);

        return toResponse(updatedBusinessUnit);
    }

    private BusinessUnit findBusinessUnit(UUID id) {

        return businessUnitRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Business unit not found: " + id
                        )
                );
    }

    private String normalizeDescription(String description) {

        if (description == null || description.isBlank()) {
            return null;
        }

        return description.strip();
    }

    private BusinessUnitResponse toResponse(
            BusinessUnit businessUnit
    ) {

        return new BusinessUnitResponse(
                businessUnit.getId(),
                businessUnit.getCode(),
                businessUnit.getName(),
                businessUnit.getDescription(),
                businessUnit.isActive(),
                businessUnit.getCreatedAt(),
                businessUnit.getUpdatedAt()
        );
    }
}