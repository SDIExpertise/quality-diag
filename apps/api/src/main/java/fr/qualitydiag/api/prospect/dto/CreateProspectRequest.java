package fr.qualitydiag.api.prospect.dto;

import fr.qualitydiag.api.prospect.ProspectSource;

public record CreateProspectRequest(
        String firstName,
        String lastName,
        String email,
        String phone,
        String company,
        ProspectSource source,
        String notes
) {}
