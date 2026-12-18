package fr.qualitydiag.api.booking.dto;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record BookingAdminDto(
        UUID bookingId,
        String reference,
        String status,
        String slotDate,
        String slotStart,
        String slotEnd,
        String customerName,
        String customerEmail,
        String customerPhone,
        List<String> diagnostics,
        Integer totalEurCents,
        OffsetDateTime confirmedAt,
        String internalNotes,
        UUID assignedDiagnosticianId,
        String assignedDiagnosticianName
) {}
