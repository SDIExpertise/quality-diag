package fr.qualitydiag.api.quotesession.dto;

import fr.qualitydiag.api.quotesession.QuoteSession;
import fr.qualitydiag.api.quotesession.QuoteSessionStatus;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public record QuoteSessionAdminDto(
        UUID id,
        String publicToken,
        String projectType,
        UUID communeId,
        QuoteSessionStatus status,
        String currentStep,
        Map<String, Object> propertyDetails,
        List<String> selectedDiagSlugs,
        Map<String, Object> estimateSnapshot,
        Map<String, Object> contactDetails,
        OffsetDateTime expiresAt,
        OffsetDateTime createdAt
) {
    public static QuoteSessionAdminDto from(QuoteSession qs) {
        // Mask public token: show first 8 chars of token hash + "***"
        String hash = qs.getPublicTokenHash();
        String maskedToken = hash != null && hash.length() >= 8
                ? hash.substring(0, 8) + "***"
                : "***";

        return new QuoteSessionAdminDto(
                qs.getId(),
                maskedToken,
                qs.getProjectType() != null ? qs.getProjectType().name() : null,
                qs.getCommune() != null ? qs.getCommune().getId() : null,
                qs.getStatus(),
                qs.getCurrentStep(),
                qs.getPropertyDetails(),
                qs.getSelectedDiagSlugs(),
                qs.getEstimateSnapshot(),
                qs.getContactDetails(),
                qs.getExpiresAt(),
                qs.getCreatedAt()
        );
    }
}
