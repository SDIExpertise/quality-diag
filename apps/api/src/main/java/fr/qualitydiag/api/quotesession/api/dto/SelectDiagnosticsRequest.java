package fr.qualitydiag.api.quotesession.api.dto;

import jakarta.validation.constraints.NotNull;

import java.util.List;

public record SelectDiagnosticsRequest(
        @NotNull List<String> slugs
) {}
