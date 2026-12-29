package TalentMatchAI.organization.controller;

import TalentMatchAI.common.dto.ActiveStatusRequest;
import TalentMatchAI.organization.dto.BusinessUnitRequest;
import TalentMatchAI.organization.dto.BusinessUnitResponse;
import TalentMatchAI.organization.service.BusinessUnitService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/business-units")
public class BusinessUnitController {

    private final BusinessUnitService businessUnitService;

    public BusinessUnitController(
            BusinessUnitService businessUnitService
    ) {
        this.businessUnitService = businessUnitService;
    }

    @GetMapping
    public ResponseEntity<List<BusinessUnitResponse>>
    getBusinessUnits(

            @RequestParam(
                    name = "activeOnly",
                    defaultValue = "false"
            )
            boolean activeOnly

    ) {

        List<BusinessUnitResponse> responses = activeOnly
                ? businessUnitService.getActiveBusinessUnits()
                : businessUnitService.getAllBusinessUnits();

        return ResponseEntity.ok(responses);
    }

    @GetMapping("/{id}")
    public ResponseEntity<BusinessUnitResponse>
    getBusinessUnitById(

            @PathVariable("id") UUID id

    ) {

        BusinessUnitResponse response =
                businessUnitService.getBusinessUnitById(id);

        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<BusinessUnitResponse>
    createBusinessUnit(

            @Valid @RequestBody BusinessUnitRequest request

    ) {

        BusinessUnitResponse response =
                businessUnitService.createBusinessUnit(request);

        URI location = URI.create(
                "/api/business-units/" + response.id()
        );

        return ResponseEntity
                .created(location)
                .body(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<BusinessUnitResponse>
    updateBusinessUnit(

            @PathVariable("id") UUID id,

            @Valid @RequestBody BusinessUnitRequest request

    ) {

        BusinessUnitResponse response =
                businessUnitService.updateBusinessUnit(id, request);

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<BusinessUnitResponse>
    updateActiveStatus(

            @PathVariable("id") UUID id,

            @Valid @RequestBody ActiveStatusRequest request

    ) {

        BusinessUnitResponse response =
                businessUnitService.updateActiveStatus(
                        id,
                        request.active()
                );

        return ResponseEntity.ok(response);
    }
}