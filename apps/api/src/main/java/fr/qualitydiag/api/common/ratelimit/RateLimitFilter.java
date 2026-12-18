package fr.qualitydiag.api.common.ratelimit;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Token-bucket rate limiter (Bucket4j) per IP, for sensitive public endpoints.
 * In-memory, single-instance. For multi-instance deployments, replace the
 * local ConcurrentHashMap with a distributed Bucket4j ProxyManager backed by Redis.
 */
@Component
@Order(1)
public class RateLimitFilter extends OncePerRequestFilter {

    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();

    private static final Map<String, BandwidthLimit> LIMITS = Map.of(
            "/api/v1/geography/communes/search", limit(10, 10),  // 10 req / 10s
            "/api/v1/geography/coverage/check",  limit(20, 60),  // 20 req / 60s
            "/api/v1/quote-sessions",            limit(5, 60),   // 5 req / 60s
            "/api/v1/leads/professional",        limit(3, 300)   // 3 req / 5 min
    );

    record BandwidthLimit(int tokens, int periodSeconds) {}

    private static BandwidthLimit limit(int t, int s) {
        return new BandwidthLimit(t, s);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res,
                                    FilterChain chain) throws ServletException, IOException {
        String path = req.getRequestURI();

        BandwidthLimit limitCfg = LIMITS.entrySet().stream()
                .filter(e -> path.startsWith(e.getKey()))
                .map(Map.Entry::getValue)
                .findFirst()
                .orElse(null);

        if (limitCfg == null) {
            chain.doFilter(req, res);
            return;
        }

        String clientIp = Optional.ofNullable(req.getHeader("X-Forwarded-For"))
                .map(h -> h.split(",")[0].trim())
                .orElse(req.getRemoteAddr());

        String bucketKey = path + ":" + clientIp;
        Bucket bucket = buckets.computeIfAbsent(bucketKey, k -> buildBucket(limitCfg));

        if (bucket.tryConsume(1)) {
            chain.doFilter(req, res);
        } else {
            res.setStatus(429);
            res.setContentType("application/json");
            res.getWriter().write(
                    "{\"error\":\"Trop de requ\\u00eates. R\\u00e9essayez dans quelques instants.\"}");
        }
    }

    private Bucket buildBucket(BandwidthLimit cfg) {
        Bandwidth limit = Bandwidth.builder()
                .capacity(cfg.tokens())
                .refillIntervally(cfg.tokens(), Duration.ofSeconds(cfg.periodSeconds()))
                .build();
        return Bucket.builder().addLimit(limit).build();
    }
}
