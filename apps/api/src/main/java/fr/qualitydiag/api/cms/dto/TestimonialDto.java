package fr.qualitydiag.api.cms.dto;

import java.util.UUID;

public record TestimonialDto(
        UUID id,
        String authorName,
        String authorRole,
        String content,
        Integer rating,
        String source,
        boolean isPublished,
        int sortOrder
) {}
