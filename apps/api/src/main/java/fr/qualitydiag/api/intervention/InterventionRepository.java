package fr.qualitydiag.api.intervention;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.OffsetDateTime;
import java.util.UUID;

public interface InterventionRepository extends JpaRepository<Intervention, UUID> {
    Page<Intervention> findAll(Pageable pageable);

    @Query("SELECT COUNT(i) FROM Intervention i WHERE i.status = 'COMPLETED' AND i.updatedAt >= :since")
    long countCompletedSince(OffsetDateTime since);
}
