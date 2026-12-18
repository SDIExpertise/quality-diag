package fr.qualitydiag.api.catalogue.dto;

import java.util.UUID;

public record AssainissementStandalonePriceDto(
        UUID id,
        String propertyAlias,
        int minAreaSqm,
        Integer maxAreaSqm,
        int priceCents,
        String label,
        boolean isActive
) {}
