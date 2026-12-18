package fr.qualitydiag.api.config;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Rate limiting par IP sur les endpoints publics en écriture.
 *
 * Deux profils :
 *  - SENSITIVE (formulaires, auth) : 10 req / heure
 *  - INTERACTIVE (simulateurs, session) : 60 req / heure
 */
@Component
public class RateLimitInterceptor implements HandlerInterceptor {

    // ── Chemins sensibles ────────────────────────────────────────────────────────
    private static final Set<String> SENSITIVE = Set.of(
            "/api/auth/login",
            "/api/auth/forgot-password",
            "/api/auth/reset-password",
            "/api/prospects",
            "/api/appointments/public",
            "/api/v1/leads/professional",
            "/api/v1/quote-sessions/current/contact",
            "/api/v1/bookings/confirm"
    );

    // ── Chemins interactifs (simulateurs, session devis) ─────────────────────────
    private static final Set<String> INTERACTIVE = Set.of(
            "/api/diagnostics/simulate",
            "/api/v1/pricing/simulate",
            "/api/v1/quote-sessions",
            "/api/v1/bookings/hold"
    );

    private final Map<String, Bucket> sensitiveBuckets = new ConcurrentHashMap<>();
    private final Map<String, Bucket> interactiveBuckets = new ConcurrentHashMap<>();

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response,
                             Object handler) throws IOException {

        if (!"POST".equalsIgnoreCase(request.getMethod())) return true;

        String path = request.getRequestURI();
        String ip = extractIp(request);

        Bucket bucket = null;
        if (SENSITIVE.contains(path)) {
            bucket = sensitiveBuckets.computeIfAbsent(ip, k -> newBucket(10));
        } else if (INTERACTIVE.contains(path)) {
            bucket = interactiveBuckets.computeIfAbsent(ip, k -> newBucket(60));
        }

        if (bucket != null && !bucket.tryConsume(1)) {
            response.setStatus(429);
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write(
                    "{\"status\":429,\"error\":\"Too Many Requests\"," +
                    "\"message\":\"Trop de requêtes. Réessayez dans quelques minutes.\"}"
            );
            return false;
        }

        return true;
    }

    private static Bucket newBucket(long capacity) {
        return Bucket.builder()
                .addLimit(Bandwidth.builder()
                        .capacity(capacity)
                        .refillGreedy(capacity, Duration.ofHours(1))
                        .build())
                .build();
    }

    private static String extractIp(HttpServletRequest request) {
        String xff = request.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            return xff.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
