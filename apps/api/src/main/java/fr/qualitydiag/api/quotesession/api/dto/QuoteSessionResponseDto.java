package fr.qualitydiag.api.quotesession.api.dto;

import fr.qualitydiag.api.quotesession.QuoteSession;

import java.time.OffsetDateTime;
import java.util.UUID;

public record QuoteSessionResponseDto(
        UUID id,
        String projectType,
        String status,
        String currentStep,
        Location location,
        String selectedPackSlug,
        String paymentMode,
        String fullAddress,
        OffsetDateTime createdAt,
        OffsetDateTime expiresAt
) {
    public record Location(UUID communeId, String communeName, String departmentCode, String postalCode) {}

    public static QuoteSessionResponseDto from(QuoteSession s) {
        Location loc = null;
        if (s.getCommune() != null) {
            loc = new Location(
                    s.getCommune().getId(),
                    s.getCommune().getName(),
                    s.getCommune().getDepartment().getCode(),
                    s.getPostalCode()
            );
        }
        return new QuoteSessionResponseDto(
                s.getId(),
                s.getProjectType().name(),
                s.getStatus().name(),
                s.getCurrentStep(),
                loc,
                s.getSelectedPackSlug(),
                s.getPaymentMode(),
                s.getFullAddress(),
                s.getCreatedAt(),
                s.getExpiresAt()
        );
    }
}
