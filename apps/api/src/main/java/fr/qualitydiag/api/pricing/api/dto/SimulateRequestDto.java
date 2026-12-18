package fr.qualitydiag.api.pricing.api.dto;

import jakarta.validation.constraints.NotBlank;

public record SimulateRequestDto(
        @NotBlank String diagnosticSlug,
        Integer surfaceSqm  // nullable
) {
}
