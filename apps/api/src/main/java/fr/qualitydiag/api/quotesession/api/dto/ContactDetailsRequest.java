package fr.qualitydiag.api.quotesession.api.dto;

import jakarta.validation.constraints.Email;

public record ContactDetailsRequest(
        String firstName,
        String lastName,
        @Email String email,
        String phone,
        boolean consent
) {}
