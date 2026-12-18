package fr.qualitydiag.api.lead.dto;

import fr.qualitydiag.api.lead.ProfessionalLead;

import java.time.OffsetDateTime;
import java.util.UUID;

public record LeadDto(
        UUID id,
        String contactName,
        String companyName,
        String email,
        String phone,
        String message,
        String status,
        String notes,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
    public static LeadDto from(ProfessionalLead lead) {
        return new LeadDto(
                lead.getId(),
                lead.getContactName(),
                lead.getCompanyName(),
                lead.getEmail(),
                lead.getPhone(),
                lead.getMessage(),
                lead.getStatus(),
                lead.getNotes(),
                lead.getCreatedAt(),
                lead.getUpdatedAt()
        );
    }
}
