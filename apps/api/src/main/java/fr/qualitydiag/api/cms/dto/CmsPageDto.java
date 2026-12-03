package fr.qualitydiag.api.cms.dto;

import fr.qualitydiag.api.cms.PageStatus;

import java.time.OffsetDateTime;
import java.util.UUID;

public record CmsPageDto(
        UUID id,
        String slug,
        String title,
        String content,
        String excerpt,
        PageStatus status,
        String pageType,
        UUID diagnosticTypeId,
        UUID cityId,
        OffsetDateTime publishedAt,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {}
