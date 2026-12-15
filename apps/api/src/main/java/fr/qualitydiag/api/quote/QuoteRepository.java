package fr.qualitydiag.api.quote;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface QuoteRepository extends JpaRepository<Quote, UUID> {
    Page<Quote> findAll(Pageable pageable);

    @Query("SELECT COUNT(q) FROM Quote q WHERE q.status = :status")
    long countByStatus(QuoteStatus status);

    @Query("SELECT q FROM Quote q WHERE q.customer.id = :customerId ORDER BY q.createdAt DESC")
    List<Quote> findByCustomerId(UUID customerId);
}
