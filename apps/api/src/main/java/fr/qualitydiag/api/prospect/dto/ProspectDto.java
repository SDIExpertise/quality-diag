package fr.qualitydiag.api.prospect.dto;

import fr.qualitydiag.api.prospect.ProspectSource;
import fr.qualitydiag.api.prospect.ProspectStatus;

import java.time.OffsetDateTime;
import java.util.UUID;

public record ProspectDto(
        UUID id,
        String firstName,
        String lastName,
        String email,
        String phone,
        String company,
        ProspectSource source,
        ProspectStatus status,
        UUID assignedToId,
        String notes,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {}
