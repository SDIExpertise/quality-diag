package fr.qualitydiag.api.prospect;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ProspectEventRepository extends JpaRepository<ProspectEvent, UUID> {
    List<ProspectEvent> findByProspectIdOrderByCreatedAtDesc(UUID prospectId);
}
