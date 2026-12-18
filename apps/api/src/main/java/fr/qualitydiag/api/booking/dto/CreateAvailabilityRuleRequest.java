package fr.qualitydiag.api.booking.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CreateAvailabilityRuleRequest(
        @NotNull @Min(1) @Max(7) Integer dayOfWeek,
        @NotBlank String startTime,
        @NotBlank String endTime,
        @NotNull @Min(15) Integer slotDurationMinutes
) {}
