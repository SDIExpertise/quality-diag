package fr.qualitydiag.api.appointment.dto;

import fr.qualitydiag.api.appointment.AppointmentStatus;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record AppointmentDto(
        UUID id,
        UUID customerId,
        UUID propertyId,
        UUID diagnosticianId,
        AppointmentStatus status,
        OffsetDateTime scheduledAt,
        int durationMinutes,
        String addressLine1,
        String addressLine2,
        String city,
        String postalCode,
        String instructions,
        List<UUID> diagnosticTypeIds,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {}
