package fr.qualitydiag.api.appointment.dto;

import java.time.OffsetDateTime;
import java.util.List;

public record AvailabilityResponse(
        List<TimeSlot> availableSlots
) {
    public record TimeSlot(OffsetDateTime start, OffsetDateTime end) {}
}
