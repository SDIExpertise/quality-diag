package fr.qualitydiag.api.catalogue.dto;

import java.util.UUID;

public record DiagnosticAreaPriceDto(
        UUID id,
        UUID diagnosticTypeId,
        UUID areaId,
        int priceCents,
        boolean isActive
) {}
