package fr.qualitydiag.api.cms.dto;

import java.util.UUID;

public record FaqDto(
        UUID id,
        String question,
        String answer,
        String category,
        UUID diagnosticTypeId,
        boolean isPublished,
        int sortOrder
) {}
