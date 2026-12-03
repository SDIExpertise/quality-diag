package fr.qualitydiag.api.auth.dto;

import java.util.UUID;

public record LoginResponse(
        String accessToken,
        String refreshToken,
        long expiresIn,
        UserDto user
) {
    public record UserDto(
            UUID id,
            String email,
            String firstName,
            String lastName,
            String role
    ) {}
}
