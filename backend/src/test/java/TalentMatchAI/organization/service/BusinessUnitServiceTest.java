package TalentMatchAI.organization.service;

import TalentMatchAI.common.exception.DuplicateResourceException;
import TalentMatchAI.common.exception.ResourceNotFoundException;
import TalentMatchAI.organization.dto.BusinessUnitRequest;
import TalentMatchAI.organization.dto.BusinessUnitResponse;
import TalentMatchAI.organization.entity.BusinessUnit;
import TalentMatchAI.organization.repository.BusinessUnitRepository;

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
class BusinessUnitServiceTest {

    @Mock
    private BusinessUnitRepository businessUnitRepository;

    @Mock private TalentMatchAI.work.Audit audit;

    @InjectMocks
    private BusinessUnitService businessUnitService;

    private UUID businessUnitId;
    private BusinessUnit businessUnit;

    @BeforeEach
    void setUp() {

        businessUnitId = UUID.randomUUID();

        businessUnit = new BusinessUnit(
                "DEV-X",
                "Development X",
                "Software development"
        );
    }

    @Test
    void shouldCreateBusinessUnit() {

        BusinessUnitRequest request = new BusinessUnitRequest(
                "DEV-Y",
                "Development Y",
                "Development business unit"
        );

        when(businessUnitRepository.existsByCodeIgnoreCase("DEV-Y"))
                .thenReturn(false);

        when(businessUnitRepository.saveAndFlush(any(BusinessUnit.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        BusinessUnitResponse response =
                businessUnitService.createBusinessUnit(request);

        assertEquals("DEV-Y", response.code());
        assertEquals("Development Y", response.name());
        assertEquals("Development business unit", response.description());
        assertTrue(response.active());

        verify(businessUnitRepository)
                .saveAndFlush(any(BusinessUnit.class));
    }

    @Test
    void shouldNormalizeBusinessUnitInput() {

        BusinessUnitRequest request = new BusinessUnitRequest(
                "  dev-x  ",
                "  Development X  ",
                "  Software development  "
        );

        when(businessUnitRepository.existsByCodeIgnoreCase("DEV-X"))
                .thenReturn(false);

        when(businessUnitRepository.saveAndFlush(any(BusinessUnit.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        BusinessUnitResponse response =
                businessUnitService.createBusinessUnit(request);

        assertEquals("DEV-X", response.code());
        assertEquals("Development X", response.name());
        assertEquals("Software development", response.description());
    }

    @Test
    void shouldRejectDuplicateBusinessUnitCode() {

        BusinessUnitRequest request = new BusinessUnitRequest(
                "DEV-X",
                "Duplicate Business Unit",
                null
        );

        when(businessUnitRepository.existsByCodeIgnoreCase("DEV-X"))
                .thenReturn(true);

        assertThrows(
                DuplicateResourceException.class,
                () -> businessUnitService.createBusinessUnit(request)
        );

        verify(businessUnitRepository, never())
                .saveAndFlush(any(BusinessUnit.class));
    }

    @Test
    void shouldRetrieveBusinessUnitById() {

        when(businessUnitRepository.findById(businessUnitId))
                .thenReturn(Optional.of(businessUnit));

        BusinessUnitResponse response =
                businessUnitService.getBusinessUnitById(businessUnitId);

        assertEquals("DEV-X", response.code());
        assertEquals("Development X", response.name());
    }

    @Test
    void shouldRejectMissingBusinessUnit() {

        when(businessUnitRepository.findById(businessUnitId))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> businessUnitService.getBusinessUnitById(businessUnitId)
        );
    }

    @Test
    void shouldUpdateBusinessUnit() {

        BusinessUnitRequest request = new BusinessUnitRequest(
                "DEV-X",
                "Updated Development X",
                "Updated description"
        );

        when(businessUnitRepository.findById(businessUnitId))
                .thenReturn(Optional.of(businessUnit));

        when(businessUnitRepository
                .existsByCodeIgnoreCaseAndIdNot("DEV-X", businessUnitId))
                .thenReturn(false);

        when(businessUnitRepository.saveAndFlush(any(BusinessUnit.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        BusinessUnitResponse response =
                businessUnitService.updateBusinessUnit(
                        businessUnitId,
                        request
                );

        assertEquals("Updated Development X", response.name());
        assertEquals("Updated description", response.description());
    }

    @Test
    void shouldRejectDuplicateCodeDuringUpdate() {

        BusinessUnitRequest request = new BusinessUnitRequest(
                "DEV-Y",
                "Development X",
                null
        );

        when(businessUnitRepository.findById(businessUnitId))
                .thenReturn(Optional.of(businessUnit));

        when(businessUnitRepository
                .existsByCodeIgnoreCaseAndIdNot("DEV-Y", businessUnitId))
                .thenReturn(true);

        assertThrows(
                DuplicateResourceException.class,
                () -> businessUnitService.updateBusinessUnit(
                        businessUnitId,
                        request
                )
        );

        verify(businessUnitRepository, never())
                .saveAndFlush(any(BusinessUnit.class));
    }

    @Test
    void shouldDeactivateBusinessUnit() {

        when(businessUnitRepository.findById(businessUnitId))
                .thenReturn(Optional.of(businessUnit));

        when(businessUnitRepository.saveAndFlush(any(BusinessUnit.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        BusinessUnitResponse response =
                businessUnitService.updateActiveStatus(
                        businessUnitId,
                        false
                );

        assertFalse(response.active());
        assertFalse(businessUnit.isActive());
    }

    @Test
    void shouldRetrieveActiveBusinessUnits() {

        when(businessUnitRepository.findByActiveTrueOrderByNameAsc())
                .thenReturn(List.of(businessUnit));

        List<BusinessUnitResponse> responses =
                businessUnitService.getActiveBusinessUnits();

        assertEquals(1, responses.size());
        assertEquals("DEV-X", responses.get(0).code());
        assertTrue(responses.get(0).active());

        verify(businessUnitRepository)
                .findByActiveTrueOrderByNameAsc();
    }

    @Test
    void shouldConvertBlankDescriptionToNull() {

        BusinessUnitRequest request = new BusinessUnitRequest(
                "DEV-X",
                "Development X",
                "   "
        );

        when(businessUnitRepository.existsByCodeIgnoreCase("DEV-X"))
                .thenReturn(false);

        when(businessUnitRepository.saveAndFlush(any(BusinessUnit.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        BusinessUnitResponse response =
                businessUnitService.createBusinessUnit(request);

        assertNull(response.description());
    }
}