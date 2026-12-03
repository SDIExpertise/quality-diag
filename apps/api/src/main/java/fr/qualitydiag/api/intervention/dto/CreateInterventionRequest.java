package fr.qualitydiag.api.intervention.dto;

import jakarta.validation.constraints.NotNull;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record CreateInterventionRequest(
        UUID quoteId,
        UUID appointmentId,
        @NotNull UUID customerId,
        UUID propertyId,
        UUID diagnosticianId,
        OffsetDateTime scheduledAt,
        Integer durationMinutes,
        String addressLine1,
        String addressLine2,
        String city,
        String postalCode,
        String internalNotes,
        List<UUID> diagnosticTypeIds
) {}
