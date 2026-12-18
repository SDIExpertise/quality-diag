package fr.qualitydiag.api.lead;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ProfessionalLeadRepository extends JpaRepository<ProfessionalLead, UUID> {

    Page<ProfessionalLead> findAllByOrderByCreatedAtDesc(Pageable pageable);

    Page<ProfessionalLead> findByStatusOrderByCreatedAtDesc(String status, Pageable pageable);

    long countByStatus(String status);
}
