package fr.qualitydiag.api.user.dto;

public record UpdateUserRequest(
        String firstName,
        String lastName,
        String phone,
        String role
) {}
