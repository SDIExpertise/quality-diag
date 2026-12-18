package fr.qualitydiag.api.quotesession.api.dto;

public record UpdatePackRequest(
        String packSlug,
        String paymentMode,
        String fullAddress
) {}
