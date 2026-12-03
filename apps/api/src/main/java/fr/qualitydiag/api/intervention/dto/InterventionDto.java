package fr.qualitydiag.api.intervention.dto;

import fr.qualitydiag.api.intervention.InterventionStatus;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record InterventionDto(
        UUID id,
        UUID quoteId,
        UUID appointmentId,
        UUID customerId,
        UUID propertyId,
        UUID diagnosticianId,
        InterventionStatus status,
        OffsetDateTime scheduledAt,
        Integer durationMinutes,
        String addressLine1,
        String addressLine2,
        String city,
        String postalCode,
        String internalNotes,
        List<UUID> diagnosticTypeIds,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {}
