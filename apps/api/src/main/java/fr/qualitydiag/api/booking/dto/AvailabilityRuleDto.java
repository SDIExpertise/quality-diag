package fr.qualitydiag.api.booking.dto;

import fr.qualitydiag.api.booking.AvailabilityRule;

import java.util.UUID;

public record AvailabilityRuleDto(
        UUID id,
        int dayOfWeek,
        String startTime,
        String endTime,
        int slotDurationMinutes
) {
    public static AvailabilityRuleDto from(AvailabilityRule rule) {
        return new AvailabilityRuleDto(
                rule.getId(),
                rule.getDayOfWeek(),
                rule.getStartTime() != null ? rule.getStartTime().toString() : null,
                rule.getEndTime() != null ? rule.getEndTime().toString() : null,
                rule.getSlotDurationMinutes()
        );
    }
}
