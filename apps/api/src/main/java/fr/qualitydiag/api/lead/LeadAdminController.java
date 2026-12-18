package fr.qualitydiag.api.lead;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

/**
 * Public endpoint to submit a professional (B2B) lead.
 * Authenticated admin endpoints for lead management are handled separately.
 */
@RestController
@RequestMapping("/api/v1/leads")
public class LeadAdminController {

    private final LeadService leadService;
    private final ProfessionalLeadRepository leadRepository;

    public LeadAdminController(LeadService leadService,
                                ProfessionalLeadRepository leadRepository) {
        this.leadService = leadService;
        this.leadRepository = leadRepository;
    }

    // ── Public: submit a professional lead ───────────────────────────────────

    @PostMapping("/professional")
    @ResponseStatus(HttpStatus.CREATED)
    public LeadResponse createProfessionalLead(@Valid @RequestBody LeadRequest request) {
        ProfessionalLead lead = leadService.createLead(
                request.contactName(),
                request.companyName(),
                request.email(),
                request.phone(),
                request.message());
        return new LeadResponse(lead.getId(), lead.getStatus());
    }

    // ── DTOs ─────────────────────────────────────────────────────────────────

    public record LeadRequest(
            @NotBlank @Size(max = 120) String contactName,
            @Size(max = 120) String companyName,
            @NotBlank @Email @Size(max = 200) String email,
            @Size(max = 30) String phone,
            String message
    ) {}

    public record LeadResponse(UUID id, String status) {}
}
