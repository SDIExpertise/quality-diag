package fr.qualitydiag.api.quotesession.api.dto;

import fr.qualitydiag.api.quotesession.ProjectType;

import java.util.UUID;

public record UpdateQuoteSessionRequest(
        ProjectType projectType,
        UUID communeId
) {}
