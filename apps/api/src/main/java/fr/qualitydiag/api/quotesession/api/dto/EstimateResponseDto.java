package fr.qualitydiag.api.quotesession.api.dto;

import java.util.List;

public record EstimateResponseDto(
        List<EstimateItemDto> items,
        int subtotalEurCents,
        int totalEurCents,
        boolean isFirm,
        List<String> caveats
) {
    public record EstimateItemDto(
            String slug,
            String name,
            Integer priceEurCents,
            String label,
            boolean isEstimate
    ) {}
}
