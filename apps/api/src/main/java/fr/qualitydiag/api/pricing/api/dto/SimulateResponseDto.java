package fr.qualitydiag.api.pricing.api.dto;

public record SimulateResponseDto(
        String diagnosticSlug,
        Integer priceEurCents,  // null = prix sur devis
        String label,
        boolean isEstimate,
        String caveat
) {
}
