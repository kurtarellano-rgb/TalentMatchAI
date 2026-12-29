package TalentMatchAI.organization.controller;

import TalentMatchAI.common.exception.DuplicateResourceException;
import TalentMatchAI.common.exception.ResourceNotFoundException;
import TalentMatchAI.organization.dto.BusinessUnitRequest;
import TalentMatchAI.organization.dto.BusinessUnitResponse;
import TalentMatchAI.organization.service.BusinessUnitService;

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

@WebMvcTest(BusinessUnitController.class)
class BusinessUnitControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private BusinessUnitService businessUnitService;

    private UUID businessUnitId;

    private BusinessUnitResponse businessUnitResponse;

    @BeforeEach
    void setUp() {

        businessUnitId = UUID.randomUUID();

        Instant now = Instant.now();

        businessUnitResponse = new BusinessUnitResponse(
                businessUnitId,
                "DEV-X",
                "Development X",
                "Software development",
                true,
                now,
                now
        );
    }

    @Test
    void shouldRetrieveAllBusinessUnits() throws Exception {

        when(businessUnitService.getAllBusinessUnits())
                .thenReturn(List.of(businessUnitResponse));

        mockMvc.perform(get("/api/business-units"))

                .andExpect(status().isOk())

                .andExpect(jsonPath("$[0].id")
                        .value(businessUnitId.toString()))

                .andExpect(jsonPath("$[0].code")
                        .value("DEV-X"))

                .andExpect(jsonPath("$[0].name")
                        .value("Development X"));

        verify(businessUnitService)
                .getAllBusinessUnits();
    }

    @Test
    void shouldRetrieveActiveBusinessUnits() throws Exception {

        when(businessUnitService.getActiveBusinessUnits())
                .thenReturn(List.of(businessUnitResponse));

        mockMvc.perform(
                        get("/api/business-units")
                                .param("activeOnly", "true")
                )

                .andExpect(status().isOk())

                .andExpect(jsonPath("$[0].active")
                        .value(true));

        verify(businessUnitService)
                .getActiveBusinessUnits();
    }

    @Test
    void shouldRetrieveBusinessUnitById() throws Exception {

        when(businessUnitService.getBusinessUnitById(businessUnitId))
                .thenReturn(businessUnitResponse);

        mockMvc.perform(
                        get("/api/business-units/{id}", businessUnitId)
                )

                .andExpect(status().isOk())

                .andExpect(jsonPath("$.id")
                        .value(businessUnitId.toString()))

                .andExpect(jsonPath("$.code")
                        .value("DEV-X"));
    }

    @Test
    void shouldCreateBusinessUnit() throws Exception {

        when(businessUnitService.createBusinessUnit(
                any(BusinessUnitRequest.class)
        )).thenReturn(businessUnitResponse);

        String requestBody = """
                {
                    "code": "DEV-X",
                    "name": "Development X",
                    "description": "Software development"
                }
                """;

        mockMvc.perform(
                        post("/api/business-units")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestBody)
                )

                .andExpect(status().isCreated())

                .andExpect(header().string(
                        "Location",
                        "/api/business-units/" + businessUnitId
                ))

                .andExpect(jsonPath("$.code")
                        .value("DEV-X"))

                .andExpect(jsonPath("$.active")
                        .value(true));

        verify(businessUnitService)
                .createBusinessUnit(any(BusinessUnitRequest.class));
    }

    @Test
    void shouldRejectInvalidBusinessUnit() throws Exception {

        String requestBody = """
                {
                    "code": "",
                    "name": "",
                    "description": "Invalid request"
                }
                """;

        mockMvc.perform(
                        post("/api/business-units")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestBody)
                )

                .andExpect(status().isBadRequest())

                .andExpect(jsonPath("$.status").value(400))

                .andExpect(jsonPath("$.fieldErrors.code").exists())

                .andExpect(jsonPath("$.fieldErrors.name").exists());

        verifyNoInteractions(businessUnitService);
    }

    @Test
    void shouldRejectDuplicateBusinessUnit() throws Exception {

        when(businessUnitService.createBusinessUnit(
                any(BusinessUnitRequest.class)
        )).thenThrow(
                new DuplicateResourceException(
                        "Business unit code already exists"
                )
        );

        String requestBody = """
                {
                    "code": "DEV-X",
                    "name": "Development X"
                }
                """;

        mockMvc.perform(
                        post("/api/business-units")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestBody)
                )

                .andExpect(status().isConflict())

                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void shouldReturnNotFoundForMissingBusinessUnit()
            throws Exception {

        when(businessUnitService.getBusinessUnitById(businessUnitId))
                .thenThrow(
                        new ResourceNotFoundException(
                                "Business unit not found"
                        )
                );

        mockMvc.perform(
                        get("/api/business-units/{id}", businessUnitId)
                )

                .andExpect(status().isNotFound())

                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void shouldUpdateBusinessUnit() throws Exception {

        BusinessUnitResponse updatedResponse =
                new BusinessUnitResponse(
                        businessUnitId,
                        "DEV-X",
                        "Updated Development X",
                        "Updated description",
                        true,
                        Instant.now(),
                        Instant.now()
                );

        when(businessUnitService.updateBusinessUnit(
                eq(businessUnitId),
                any(BusinessUnitRequest.class)
        )).thenReturn(updatedResponse);

        String requestBody = """
                {
                    "code": "DEV-X",
                    "name": "Updated Development X",
                    "description": "Updated description"
                }
                """;

        mockMvc.perform(
                        put("/api/business-units/{id}", businessUnitId)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestBody)
                )

                .andExpect(status().isOk())

                .andExpect(jsonPath("$.name")
                        .value("Updated Development X"));
    }

    @Test
    void shouldDeactivateBusinessUnit() throws Exception {

        BusinessUnitResponse inactiveResponse =
                new BusinessUnitResponse(
                        businessUnitId,
                        "DEV-X",
                        "Development X",
                        "Software development",
                        false,
                        Instant.now(),
                        Instant.now()
                );

        when(businessUnitService.updateActiveStatus(
                businessUnitId,
                false
        )).thenReturn(inactiveResponse);

        mockMvc.perform(
                        patch(
                                "/api/business-units/{id}/status",
                                businessUnitId
                        )
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {
                                            "active": false
                                        }
                                        """)
                )

                .andExpect(status().isOk())

                .andExpect(jsonPath("$.active").value(false));

        verify(businessUnitService)
                .updateActiveStatus(businessUnitId, false);
    }

    @Test
    void shouldRejectMissingActiveStatus() throws Exception {

        mockMvc.perform(
                        patch(
                                "/api/business-units/{id}/status",
                                businessUnitId
                        )
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{}")
                )

                .andExpect(status().isBadRequest())

                .andExpect(jsonPath("$.fieldErrors.active").exists());

        verifyNoInteractions(businessUnitService);
    }

    @Test
    void shouldRejectInvalidUuid() throws Exception {

        mockMvc.perform(
                        get("/api/business-units/invalid-uuid")
                )

                .andExpect(status().isBadRequest())

                .andExpect(jsonPath("$.status").value(400));

        verifyNoInteractions(businessUnitService);
    }

    @Test
    void shouldRejectMalformedJson() throws Exception {

        mockMvc.perform(
                        post("/api/business-units")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{ invalid json")
                )

                .andExpect(status().isBadRequest())

                .andExpect(jsonPath("$.status").value(400));

        verifyNoInteractions(businessUnitService);
    }
}