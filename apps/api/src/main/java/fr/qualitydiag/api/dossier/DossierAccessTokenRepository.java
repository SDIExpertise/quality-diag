package fr.qualitydiag.api.dossier;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;
import java.util.UUID;

public interface DossierAccessTokenRepository extends JpaRepository<DossierAccessToken, UUID> {

    Optional<DossierAccessToken> findByToken(UUID token);

    @Query("SELECT t FROM DossierAccessToken t WHERE t.interventionId = :interventionId AND t.revokedAt IS NULL AND t.expiresAt > CURRENT_TIMESTAMP ORDER BY t.createdAt DESC")
    Optional<DossierAccessToken> findValidByInterventionId(UUID interventionId);
}
