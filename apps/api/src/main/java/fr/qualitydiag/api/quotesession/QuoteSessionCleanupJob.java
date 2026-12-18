package fr.qualitydiag.api.quotesession;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;

@Component
public class QuoteSessionCleanupJob {

    private static final Logger log = LoggerFactory.getLogger(QuoteSessionCleanupJob.class);
    private static final int PURGE_AFTER_DAYS = 180;

    private final QuoteSessionRepository repository;

    public QuoteSessionCleanupJob(QuoteSessionRepository repository) {
        this.repository = repository;
    }

    @Scheduled(cron = "0 0 3 * * *")
    @Transactional
    public void run() {
        OffsetDateTime now = OffsetDateTime.now();
        int expired = repository.markExpiredSessions(now);
        int purged = repository.purgeOldSessions(now.minusDays(PURGE_AFTER_DAYS));
        log.info("QuoteSessionCleanup: {} marquées EXPIRED, {} purgées (> {} jours)",
                expired, purged, PURGE_AFTER_DAYS);
    }
}
