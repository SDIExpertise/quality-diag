package fr.qualitydiag.api.quotesession.api.dto;

import fr.qualitydiag.api.quotesession.ProjectType;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record CreateQuoteSessionRequest(
        @NotNull ProjectType projectType,
        @NotNull UUID communeId,
        String source
) {}
