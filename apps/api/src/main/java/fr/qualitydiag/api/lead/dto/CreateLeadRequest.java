package fr.qualitydiag.api.lead.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateLeadRequest(
        @NotBlank @Size(max = 120) String contactName,
        @Size(max = 120) String companyName,
        @NotBlank @Email @Size(max = 200) String email,
        @Size(max = 30) String phone,
        String message
) {}
