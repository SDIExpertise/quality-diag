package fr.qualitydiag.api.quotesession;

import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;

/**
 * Génère et hache les tokens opaques des QuoteSessions.
 * Le token brut n'est jamais stocké : seule son empreinte SHA-256 vit en base.
 */
@Service
public class QuoteSessionTokenService {

    public static final String COOKIE_NAME = "qd_quote_token";
    public static final int COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 jours

    private static final int TOKEN_BYTES = 32;
    private final SecureRandom random = new SecureRandom();

    public String issueRawToken() {
        byte[] buf = new byte[TOKEN_BYTES];
        random.nextBytes(buf);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(buf);
    }

    public String hash(String rawToken) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(rawToken.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder(digest.length * 2);
            for (byte b : digest) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 non disponible", e);
        }
    }
}
