package fr.qualitydiag.api.catalogue.dto;

import java.util.UUID;

public record AreaDto(
        UUID id,
        String code,
        String label,
        UUID propertyCategoryId,
        String propertyCategoryAlias,
        String propertyCategoryName,
        int sortOrder
) {}
