package fr.qualitydiag.api.booking;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;

@Component
public class BookingCleanupJob {

    private static final Logger log = LoggerFactory.getLogger(BookingCleanupJob.class);

    private final BookingHoldRepository bookingHoldRepository;

    public BookingCleanupJob(BookingHoldRepository bookingHoldRepository) {
        this.bookingHoldRepository = bookingHoldRepository;
    }

    @Scheduled(fixedDelay = 300_000) // every 5 minutes
    @Transactional
    public void cleanExpiredHolds() {
        OffsetDateTime now = OffsetDateTime.now();
        bookingHoldRepository.deleteAllByExpiresAtBefore(now);
        log.debug("BookingCleanupJob: verrous expirés supprimés avant {}", now);
    }
}
