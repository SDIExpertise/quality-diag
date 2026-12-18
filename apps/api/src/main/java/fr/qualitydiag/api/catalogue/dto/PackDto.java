package fr.qualitydiag.api.catalogue.dto;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record PackDto(
        UUID id,
        String slug,
        String name,
        int sortOrder,
        boolean isActive,
        List<UUID> diagnosticTypeIds,
        OffsetDateTime createdAt
) {}
