package fr.qualitydiag.api.catalogue.dto;

import java.util.List;

public record PackRecommendationDto(
        String packSlug,
        String packName,
        List<String> diagnosticSlugs,
        List<String> coveredSlugs,
        List<String> additionalSlugs,
        int unitTotalCents,
        int packTotalCents,
        int savingsCents,
        int discountPercent,
        boolean isFirmPrice
) {}
