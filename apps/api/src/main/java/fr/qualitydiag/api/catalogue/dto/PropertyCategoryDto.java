package fr.qualitydiag.api.catalogue.dto;

import java.util.UUID;

public record PropertyCategoryDto(
        UUID id,
        String alias,
        String name,
        int sortOrder
) {}
