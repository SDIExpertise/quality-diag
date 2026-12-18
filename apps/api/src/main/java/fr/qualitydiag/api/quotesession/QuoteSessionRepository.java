package fr.qualitydiag.api.quotesession;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;

public interface QuoteSessionRepository extends JpaRepository<QuoteSession, UUID> {

    Optional<QuoteSession> findByPublicTokenHash(String publicTokenHash);

    Page<QuoteSession> findAllByOrderByCreatedAtDesc(Pageable pageable);

    Page<QuoteSession> findByStatusOrderByCreatedAtDesc(QuoteSessionStatus status, Pageable pageable);

    @Modifying
    @Query("UPDATE QuoteSession q SET q.status = fr.qualitydiag.api.quotesession.QuoteSessionStatus.EXPIRED, q.updatedAt = :now " +
           "WHERE q.status = fr.qualitydiag.api.quotesession.QuoteSessionStatus.IN_PROGRESS AND q.expiresAt < :now")
    int markExpiredSessions(@Param("now") OffsetDateTime now);

    @Modifying
    @Query("DELETE FROM QuoteSession q WHERE q.expiresAt < :cutoff")
    int purgeOldSessions(@Param("cutoff") OffsetDateTime cutoff);
}
