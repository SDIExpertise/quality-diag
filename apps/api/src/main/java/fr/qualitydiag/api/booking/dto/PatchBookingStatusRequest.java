package fr.qualitydiag.api.booking.dto;

public record PatchBookingStatusRequest(
        String status,
        String reason
) {}
