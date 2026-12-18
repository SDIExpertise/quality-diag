package fr.qualitydiag.api.cms.dto;

import fr.qualitydiag.api.cms.PageStatus;

import java.time.OffsetDateTime;
import java.util.UUID;

public record ArticleDto(
        UUID id,
        String slug,
        String title,
        String content,
        String excerpt,
        String coverImageUrl,
        String category,
        PageStatus status,
        OffsetDateTime publishedAt,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {}
