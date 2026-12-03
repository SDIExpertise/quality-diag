package fr.qualitydiag.api.prospect;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.OffsetDateTime;
import java.util.UUID;

public interface ProspectRepository extends JpaRepository<Prospect, UUID> {
    Page<Prospect> findAll(Pageable pageable);

    @Query("SELECT COUNT(p) FROM Prospect p WHERE p.createdAt >= :since")
    long countCreatedSince(OffsetDateTime since);
}
