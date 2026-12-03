package fr.qualitydiag.api.diagnostic.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record SimulateResponse(
        List<DiagnosticSuggestion> suggestions
) {
    public record DiagnosticSuggestion(
            UUID diagnosticTypeId,
            String slug,
            String name,
            boolean isMandatory,
            String reason,
            BigDecimal estimatedPrice,
            String priceNote
    ) {}
}
