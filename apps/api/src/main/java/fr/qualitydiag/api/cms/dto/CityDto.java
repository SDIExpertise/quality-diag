package fr.qualitydiag.api.cms.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record CityDto(
        UUID id,
        String slug,
        String name,
        String postalCode,
        String department,
        BigDecimal lat,
        BigDecimal lng,
        boolean isActive,
        int sortOrder
) {}
