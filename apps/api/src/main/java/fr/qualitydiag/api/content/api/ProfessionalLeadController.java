package fr.qualitydiag.api.content.api;

import fr.qualitydiag.api.content.ProfessionalLead;
import fr.qualitydiag.api.content.ProfessionalLeadRepository;
import fr.qualitydiag.api.content.api.dto.CreateLeadRequestDto;
import fr.qualitydiag.api.content.api.dto.CreateLeadResponseDto;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/leads")
public class ProfessionalLeadController {

    private final ProfessionalLeadRepository repo;

    public ProfessionalLeadController(ProfessionalLeadRepository repo) {
        this.repo = repo;
    }

    @PostMapping("/professional")
    @ResponseStatus(HttpStatus.CREATED)
    public CreateLeadResponseDto create(@RequestBody @Valid CreateLeadRequestDto req) {
        ProfessionalLead lead = new ProfessionalLead();
        lead.setContactName(req.contactName());
        lead.setCompanyName(req.companyName());
        lead.setEmail(req.email());
        lead.setPhone(req.phone());
        lead.setMessage(req.message());
        lead.setSource(req.source() != null ? req.source() : "professionnels-page");
        ProfessionalLead saved = repo.save(lead);
        return new CreateLeadResponseDto(saved.getId(),
                "Votre demande a bien été enregistrée. Nous vous contacterons sous 48 h.");
    }
}
