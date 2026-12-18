package fr.qualitydiag.api.quotesession.api.dto;

public record EstimateRequestDto(
        String packSlug,
        String paymentMode
) {}
