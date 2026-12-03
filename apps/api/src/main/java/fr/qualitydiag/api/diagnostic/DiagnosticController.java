package fr.qualitydiag.api.diagnostic;

import fr.qualitydiag.api.common.dto.ApiResponse;
import fr.qualitydiag.api.diagnostic.dto.DiagnosticTypeDto;
import fr.qualitydiag.api.diagnostic.dto.SimulateRequest;
import fr.qualitydiag.api.diagnostic.dto.SimulateResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/diagnostics")
@Tag(name = "Diagnostics")
public class DiagnosticController {

    private final DiagnosticService diagnosticService;

    public DiagnosticController(DiagnosticService diagnosticService) {
        this.diagnosticService = diagnosticService;
    }

    @GetMapping("/public/types")
    @Operation(summary = "List active diagnostic types (public)")
    public ResponseEntity<ApiResponse<List<DiagnosticTypeDto>>> publicTypes() {
        return ResponseEntity.ok(ApiResponse.ok(diagnosticService.findAllPublicTypes()));
    }

    @GetMapping("/types")
    @Operation(summary = "List all diagnostic types (admin)")
    public ResponseEntity<ApiResponse<List<DiagnosticTypeDto>>> allTypes() {
        return ResponseEntity.ok(ApiResponse.ok(diagnosticService.findAllTypes()));
    }

    @PostMapping("/types")
    @Operation(summary = "Create diagnostic type")
    public ResponseEntity<ApiResponse<DiagnosticTypeDto>> create(@RequestBody DiagnosticTypeDto req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(diagnosticService.createType(req)));
    }

    @PutMapping("/types/{id}")
    @Operation(summary = "Update diagnostic type")
    public ResponseEntity<ApiResponse<DiagnosticTypeDto>> update(@PathVariable UUID id,
                                                                  @RequestBody DiagnosticTypeDto req) {
        return ResponseEntity.ok(ApiResponse.ok(diagnosticService.updateType(id, req)));
    }

    @PostMapping("/simulate")
    @Operation(summary = "Simulate required diagnostics")
    public ResponseEntity<ApiResponse<SimulateResponse>> simulate(@RequestBody SimulateRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(diagnosticService.simulate(req)));
    }
}
