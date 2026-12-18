package fr.qualitydiag.api.catalogue.dto;

import java.util.UUID;

public record DpeStandalonePriceDto(
        UUID id,
        int minAreaSqm,
        Integer maxAreaSqm,
        int priceCents,
        String label,
        boolean isActive
) {}
