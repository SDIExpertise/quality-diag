package fr.qualitydiag.api.booking;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface BookingRepository extends JpaRepository<Booking, UUID> {

    Optional<Booking> findByReference(String reference);

    List<Booking> findAllByDiagnosticianIdAndSlotDateBetween(UUID diagnosticianId,
                                                              LocalDate from,
                                                              LocalDate to);

    Page<Booking> findAllByOrderBySlotDateDesc(Pageable pageable);

    Page<Booking> findByStatus(String status, Pageable pageable);

    Page<Booking> findBySlotDateBetween(LocalDate from, LocalDate to, Pageable pageable);

    List<Booking> findBySlotDateBetweenAndStatus(LocalDate from, LocalDate to, String status);

    long countByStatus(String status);

    long countBySlotDate(LocalDate slotDate);

    List<Booking> findBySlotDateAndStatus(LocalDate slotDate, String status);
}
