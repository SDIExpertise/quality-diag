package fr.qualitydiag.api.booking;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface BlockedSlotRepository extends JpaRepository<BlockedSlot, UUID> {

    List<BlockedSlot> findAllByDiagnosticianIdAndBlockedDateBetween(UUID diagnosticianId,
                                                                     LocalDate from,
                                                                     LocalDate to);

    List<BlockedSlot> findAllByDiagnosticianId(UUID diagnosticianId);
}
