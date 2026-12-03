package fr.qualitydiag.api.appointment;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.OffsetDateTime;
import java.util.UUID;

public interface AppointmentRepository extends JpaRepository<Appointment, UUID> {
    Page<Appointment> findAll(Pageable pageable);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.scheduledAt >= :from AND a.status NOT IN ('CANCELLED')")
    long countUpcomingFrom(OffsetDateTime from);
}
