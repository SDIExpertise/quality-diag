package fr.qualitydiag.api.intervention;

import fr.qualitydiag.api.common.dto.ApiResponse;
import fr.qualitydiag.api.common.dto.PageResponse;
import fr.qualitydiag.api.intervention.dto.CreateInterventionRequest;
import fr.qualitydiag.api.intervention.dto.InterventionDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/interventions")
@Tag(name = "Interventions")
public class InterventionController {

    private final InterventionService interventionService;

    public InterventionController(InterventionService interventionService) {
        this.interventionService = interventionService;
    }

    @GetMapping
    @Operation(summary = "List interventions")
    public ResponseEntity<ApiResponse<PageResponse<InterventionDto>>> list(Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(interventionService.findAll(pageable)));
    }

    @PostMapping
    @Operation(summary = "Create intervention")
    public ResponseEntity<ApiResponse<InterventionDto>> create(@Valid @RequestBody CreateInterventionRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(interventionService.create(req)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get intervention by ID")
    public ResponseEntity<ApiResponse<InterventionDto>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(interventionService.findById(id)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update intervention")
    public ResponseEntity<ApiResponse<InterventionDto>> update(@PathVariable UUID id,
                                                               @Valid @RequestBody CreateInterventionRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(interventionService.update(id, req)));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update intervention status")
    public ResponseEntity<ApiResponse<InterventionDto>> updateStatus(@PathVariable UUID id,
                                                                      @RequestBody Map<String, String> body) {
        InterventionStatus status = InterventionStatus.valueOf(body.get("status"));
        return ResponseEntity.ok(ApiResponse.ok(interventionService.updateStatus(id, status)));
    }
}
