package fr.qualitydiag.api.geography.api.dto;

public record CoverageCheckResponseDto(
        boolean covered,
        String reason,
        CommuneSummaryDto commune,
        String message
) {}
