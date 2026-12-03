package fr.qualitydiag.api.property.dto;

import fr.qualitydiag.api.property.HeatingType;
import fr.qualitydiag.api.property.PropertyType;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

public record PropertyDto(
        UUID id,
        UUID customerId,
        PropertyType type,
        String addressLine1,
        String addressLine2,
        String city,
        String postalCode,
        String country,
        BigDecimal surface,
        Integer rooms,
        Integer constructionYear,
        HeatingType heatingType,
        boolean hasCellar,
        boolean hasParking,
        Integer floor,
        Integer totalFloors,
        boolean isCopropriete,
        String lotNumber,
        String notes,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {}
