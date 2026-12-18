package fr.qualitydiag.api.cms.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

public record TestimonialDto(
        UUID id,
        String authorName,
        String authorRole,
        String content,
        Integer rating,
        String source,
        boolean isPublished,
        int sortOrder,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {}
