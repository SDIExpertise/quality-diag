package fr.qualitydiag.api.lead.api;

import fr.qualitydiag.api.common.dto.ApiResponse;
import fr.qualitydiag.api.common.dto.PageResponse;
import fr.qualitydiag.api.lead.ProfessionalLead;
import fr.qualitydiag.api.lead.ProfessionalLeadRepository;
import fr.qualitydiag.api.lead.dto.CreateLeadRequest;
import fr.qualitydiag.api.lead.dto.LeadDto;
import fr.qualitydiag.api.lead.dto.PatchLeadRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@RestController
@Tag(name = "Leads")
public class LeadAdminController {

    private final ProfessionalLeadRepository repository;

    public LeadAdminController(ProfessionalLeadRepository repository) {
        this.repository = repository;
    }

    // ── Public endpoint: submit a professional lead ───────────────────────────

    @PostMapping("/api/v1/leads/professional")
    @Operation(summary = "Submit a professional lead (public)")
    public ResponseEntity<ApiResponse<LeadDto>> create(@Valid @RequestBody CreateLeadRequest req) {
        ProfessionalLead lead = new ProfessionalLead();
        lead.setContactName(req.contactName());
        lead.setCompanyName(req.companyName());
        lead.setEmail(req.email());
        lead.setPhone(req.phone());
        lead.setMessage(req.message());
        lead = repository.save(lead);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(LeadDto.from(lead), "Lead enregistré"));
    }

    // ── Admin endpoints ───────────────────────────────────────────────────────

    @GetMapping("/api/v1/admin/leads")
    @Operation(summary = "List professional leads (admin)")
    public ResponseEntity<ApiResponse<PageResponse<LeadDto>>> list(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ProfessionalLead> results = (status != null && !status.isBlank())
                ? repository.findByStatusOrderByCreatedAtDesc(status, pageable)
                : repository.findAllByOrderByCreatedAtDesc(pageable);
        Page<LeadDto> dtoPage = results.map(LeadDto::from);
        return ResponseEntity.ok(ApiResponse.ok(PageResponse.from(dtoPage)));
    }

    @GetMapping("/api/v1/admin/leads/{id}")
    @Operation(summary = "Get a professional lead by ID (admin)")
    public ResponseEntity<ApiResponse<LeadDto>> getById(@PathVariable UUID id) {
        ProfessionalLead lead = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lead introuvable"));
        return ResponseEntity.ok(ApiResponse.ok(LeadDto.from(lead)));
    }

    @PatchMapping("/api/v1/admin/leads/{id}")
    @Operation(summary = "Update lead status and/or notes (admin)")
    public ResponseEntity<ApiResponse<LeadDto>> patch(
            @PathVariable UUID id,
            @RequestBody PatchLeadRequest req
    ) {
        ProfessionalLead lead = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lead introuvable"));
        if (req.status() != null) lead.setStatus(req.status());
        if (req.notes() != null) lead.setNotes(req.notes());
        lead = repository.save(lead);
        return ResponseEntity.ok(ApiResponse.ok(LeadDto.from(lead)));
    }
}
