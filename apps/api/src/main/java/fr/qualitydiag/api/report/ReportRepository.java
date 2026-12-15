package fr.qualitydiag.api.report;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.UUID;

public interface ReportRepository extends JpaRepository<Report, UUID> {
    Page<Report> findAll(Pageable pageable);

    @Query("SELECT COUNT(r) FROM Report r WHERE r.status = 'PENDING'")
    long countPending();

    List<Report> findByInterventionId(UUID interventionId);
}
