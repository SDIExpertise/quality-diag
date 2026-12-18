package fr.qualitydiag.api.lead.dto;

public record PatchLeadRequest(
        String status,
        String notes
) {}
