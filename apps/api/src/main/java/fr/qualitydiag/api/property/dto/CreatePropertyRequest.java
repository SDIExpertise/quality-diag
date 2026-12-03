package fr.qualitydiag.api.property.dto;

import fr.qualitydiag.api.property.HeatingType;
import fr.qualitydiag.api.property.PropertyType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.UUID;

public record CreatePropertyRequest(
        UUID customerId,
        @NotNull PropertyType type,
        @NotBlank String addressLine1,
        String addressLine2,
        @NotBlank String city,
        @NotBlank String postalCode,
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
        String notes
) {}
