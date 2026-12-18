package fr.qualitydiag.api.booking;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public interface BookingHoldRepository extends JpaRepository<BookingHold, UUID> {

    List<BookingHold> findAllByDiagnosticianIdAndSlotDateBetweenAndExpiresAtAfter(
            UUID diagnosticianId,
            LocalDate from,
            LocalDate to,
            OffsetDateTime now
    );

    void deleteByQuoteSessionId(UUID sessionId);

    void deleteAllByExpiresAtBefore(OffsetDateTime now);
}
