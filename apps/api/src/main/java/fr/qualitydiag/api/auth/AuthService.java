package fr.qualitydiag.api.auth;

import fr.qualitydiag.api.auth.dto.*;
import fr.qualitydiag.api.common.exception.ResourceNotFoundException;
import fr.qualitydiag.api.common.exception.UnauthorizedException;
import fr.qualitydiag.api.user.User;
import fr.qualitydiag.api.user.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.jwt.refresh-expiration}")
    private long refreshExpirationMs;

    public AuthService(UserRepository userRepository,
                       RefreshTokenRepository refreshTokenRepository,
                       PasswordResetTokenRepository passwordResetTokenRepository,
                       JwtService jwtService,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmailAndNotDeleted(request.email())
                .orElseThrow(() -> new UnauthorizedException("Invalid credentials"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid credentials");
        }

        if (!user.isActive()) {
            throw new UnauthorizedException("Account is inactive");
        }

        user.setLastLoginAt(OffsetDateTime.now());
        userRepository.save(user);

        return buildLoginResponse(user);
    }

    @Transactional
    public LoginResponse refresh(RefreshRequest request) {
        String tokenHash = jwtService.hashToken(request.refreshToken());
        RefreshToken stored = refreshTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new UnauthorizedException("Invalid refresh token"));

        if (!stored.isValid()) {
            throw new UnauthorizedException("Refresh token expired or revoked");
        }

        stored.setRevokedAt(OffsetDateTime.now());
        refreshTokenRepository.save(stored);

        return buildLoginResponse(stored.getUser());
    }

    @Transactional
    public void logout(String userId) {
        try {
            java.util.UUID uid = java.util.UUID.fromString(userId);
            refreshTokenRepository.revokeAllByUserId(uid);
        } catch (Exception e) {
            // ignore
        }
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        userRepository.findByEmailAndNotDeleted(request.email()).ifPresent(user -> {
            String rawToken = jwtService.generateRefreshToken();
            String tokenHash = jwtService.hashToken(rawToken);

            PasswordResetToken prt = new PasswordResetToken();
            prt.setUser(user);
            prt.setTokenHash(tokenHash);
            prt.setExpiresAt(OffsetDateTime.now().plusHours(2));
            passwordResetTokenRepository.save(prt);
            // In production, send email with rawToken
        });
        // Always return 200 to prevent user enumeration
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        String tokenHash = jwtService.hashToken(request.token());
        PasswordResetToken prt = passwordResetTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new UnauthorizedException("Invalid or expired token"));

        if (!prt.isValid()) {
            throw new UnauthorizedException("Token expired or already used");
        }

        User user = prt.getUser();
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);

        prt.setUsedAt(OffsetDateTime.now());
        passwordResetTokenRepository.save(prt);

        refreshTokenRepository.revokeAllByUserId(user.getId());
    }

    public User getCurrentUser(String email) {
        return userRepository.findByEmailAndNotDeleted(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private LoginResponse buildLoginResponse(User user) {
        String roleName = user.getRole() != null ? user.getRole().getName() : "USER";
        String accessToken = jwtService.generateAccessToken(user.getId(), roleName);
        String rawRefresh = jwtService.generateRefreshToken();
        String refreshHash = jwtService.hashToken(rawRefresh);

        RefreshToken rt = new RefreshToken();
        rt.setUser(user);
        rt.setTokenHash(refreshHash);
        rt.setExpiresAt(OffsetDateTime.now().plusSeconds(refreshExpirationMs / 1000));
        refreshTokenRepository.save(rt);

        LoginResponse.UserDto userDto = new LoginResponse.UserDto(
                user.getId(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                roleName
        );

        return new LoginResponse(accessToken, rawRefresh, jwtService.getExpirationMs() / 1000, userDto);
    }
}
