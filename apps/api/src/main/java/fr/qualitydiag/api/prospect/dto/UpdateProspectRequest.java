package fr.qualitydiag.api.prospect.dto;

import fr.qualitydiag.api.prospect.ProspectSource;
import fr.qualitydiag.api.prospect.ProspectStatus;

import java.util.UUID;

public record UpdateProspectRequest(
        String firstName,
        String lastName,
        String email,
        String phone,
        String company,
        ProspectSource source,
        ProspectStatus status,
        UUID assignedToId,
        String notes
) {}
