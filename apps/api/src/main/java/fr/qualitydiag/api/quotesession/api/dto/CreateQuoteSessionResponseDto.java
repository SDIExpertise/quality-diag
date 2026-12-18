package fr.qualitydiag.api.quotesession.api.dto;

public record CreateQuoteSessionResponseDto(
        QuoteSessionResponseDto data,
        String accessToken
) {}
