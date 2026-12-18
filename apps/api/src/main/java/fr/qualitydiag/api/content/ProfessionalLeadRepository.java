package fr.qualitydiag.api.content;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ProfessionalLeadRepository extends JpaRepository<ProfessionalLead, UUID> {
}
