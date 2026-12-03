package fr.qualitydiag.api.prospect;

import fr.qualitydiag.api.common.dto.ApiResponse;
import fr.qualitydiag.api.common.dto.PageResponse;
import fr.qualitydiag.api.prospect.dto.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/prospects")
@Tag(name = "Prospects")
public class ProspectController {

    private final ProspectService prospectService;

    public ProspectController(ProspectService prospectService) {
        this.prospectService = prospectService;
    }

    @GetMapping
    @Operation(summary = "List prospects")
    public ResponseEntity<ApiResponse<PageResponse<ProspectDto>>> list(Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(prospectService.findAll(pageable)));
    }

    @PostMapping
    @Operation(summary = "Create a prospect")
    public ResponseEntity<ApiResponse<ProspectDto>> create(@Valid @RequestBody CreateProspectRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(prospectService.create(req), "Prospect created"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a prospect by ID")
    public ResponseEntity<ApiResponse<ProspectDto>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(prospectService.findById(id)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a prospect")
    public ResponseEntity<ApiResponse<ProspectDto>> update(@PathVariable UUID id,
                                                           @Valid @RequestBody UpdateProspectRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(prospectService.update(id, req)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a prospect")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable UUID id) {
        prospectService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Prospect deleted"));
    }

    @GetMapping("/{id}/events")
    @Operation(summary = "Get prospect events")
    public ResponseEntity<ApiResponse<List<ProspectService.ProspectEventDto>>> getEvents(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(prospectService.getEvents(id)));
    }

    @PostMapping("/{id}/events")
    @Operation(summary = "Add a prospect event")
    public ResponseEntity<ApiResponse<ProspectService.ProspectEventDto>> addEvent(
            @PathVariable UUID id,
            @RequestBody ProspectService.CreateEventRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(prospectService.addEvent(id, req)));
    }
}
