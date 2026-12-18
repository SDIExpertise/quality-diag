package fr.qualitydiag.api.booking.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateBlockedSlotRequest(
        @NotBlank String date,
        String startTime,
        String endTime,
        String reason
) {}
