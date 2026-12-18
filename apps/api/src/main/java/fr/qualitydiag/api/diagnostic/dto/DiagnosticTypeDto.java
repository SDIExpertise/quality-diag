package fr.qualitydiag.api.diagnostic.dto;

import fr.qualitydiag.api.diagnostic.DiagnosticCategory;

import java.time.OffsetDateTime;
import java.util.UUID;

public record DiagnosticTypeDto(
        UUID id,
        String slug,
        String code,
        String name,
        DiagnosticCategory category,
        String description,
        String legalBasis,
        Integer durationMinutes,
        boolean isActive,
        int sortOrder,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {}
