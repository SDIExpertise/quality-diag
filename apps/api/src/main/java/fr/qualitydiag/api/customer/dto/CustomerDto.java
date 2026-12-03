package fr.qualitydiag.api.customer.dto;

import fr.qualitydiag.api.customer.CustomerType;

import java.time.OffsetDateTime;
import java.util.UUID;

public record CustomerDto(
        UUID id,
        CustomerType type,
        String firstName,
        String lastName,
        String company,
        String siret,
        String email,
        String phone,
        String addressLine1,
        String addressLine2,
        String city,
        String postalCode,
        String country,
        UUID prospectId,
        String notes,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {}
