package fr.qualitydiag.api.cms.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

public record FaqDto(
        UUID id,
        String question,
        String answer,
        String category,
        UUID diagnosticTypeId,
        boolean isPublished,
        int sortOrder,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {}
