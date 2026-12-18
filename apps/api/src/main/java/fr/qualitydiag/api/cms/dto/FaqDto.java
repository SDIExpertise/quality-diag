package fr.qualitydiag.api.cms.dto;

import java.util.UUID;

public record FaqDto(
        UUID id,
        String context,
        String question,
        String answer,
        int displayOrder,
        boolean isActive
) {}
