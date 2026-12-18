package fr.qualitydiag.api.booking.dto;

import fr.qualitydiag.api.booking.BlockedSlot;

import java.util.UUID;

public record BlockedSlotDto(
        UUID id,
        String date,
        String startTime,
        String endTime,
        String reason,
        boolean isFullDay
) {
    public static BlockedSlotDto from(BlockedSlot slot) {
        boolean fullDay = slot.getStartTime() == null && slot.getEndTime() == null;
        return new BlockedSlotDto(
                slot.getId(),
                slot.getBlockedDate() != null ? slot.getBlockedDate().toString() : null,
                slot.getStartTime() != null ? slot.getStartTime().toString() : null,
                slot.getEndTime() != null ? slot.getEndTime().toString() : null,
                slot.getReason(),
                fullDay
        );
    }
}
