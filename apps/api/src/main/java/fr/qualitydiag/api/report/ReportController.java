package fr.qualitydiag.api.report;

import fr.qualitydiag.api.common.dto.ApiResponse;
import fr.qualitydiag.api.common.dto.PageResponse;
import fr.qualitydiag.api.report.dto.ReportDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/reports")
@Tag(name = "Reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping
    @Operation(summary = "List reports")
    public ResponseEntity<ApiResponse<PageResponse<ReportDto>>> list(Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(reportService.findAll(pageable)));
    }

    @PostMapping
    @Operation(summary = "Create report")
    public ResponseEntity<ApiResponse<ReportDto>> create(@RequestBody ReportService.CreateReportRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(reportService.create(req)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get report by ID")
    public ResponseEntity<ApiResponse<ReportDto>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(reportService.findById(id)));
    }

    @GetMapping("/{id}/download")
    @Operation(summary = "Get report download URL")
    public ResponseEntity<ApiResponse<String>> download(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(reportService.getDownloadUrl(id)));
    }
}
