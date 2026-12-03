package fr.qualitydiag.api.appointment.dto;

import jakarta.validation.constraints.NotNull;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record CreateAppointmentRequest(
        @NotNull UUID customerId,
        UUID propertyId,
        UUID diagnosticianId,
        @NotNull OffsetDateTime scheduledAt,
        int durationMinutes,
        String addressLine1,
        String addressLine2,
        String city,
        String postalCode,
        String instructions,
        List<UUID> diagnosticTypeIds
) {}
