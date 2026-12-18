package fr.qualitydiag.api.quotesession.api.dto;

import jakarta.validation.constraints.Min;

public record SavePropertyRequest(
        String propertyType,
        @Min(1) Integer surfaceSqm,
        Integer buildYear,
        String occupation,
        String notes
) {}
