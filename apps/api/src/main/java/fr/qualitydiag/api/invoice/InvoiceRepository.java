package fr.qualitydiag.api.invoice;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface InvoiceRepository extends JpaRepository<Invoice, UUID> {
    Page<Invoice> findAll(Pageable pageable);

    @Query("SELECT COUNT(i) FROM Invoice i WHERE i.status IN ('SENT', 'PARTIAL', 'OVERDUE')")
    long countUnpaid();

    @Query("SELECT COALESCE(SUM(i.total - i.paidAmount), 0) FROM Invoice i WHERE i.status IN ('SENT', 'PARTIAL', 'OVERDUE')")
    BigDecimal sumUnpaid();

    Optional<Invoice> findFirstByInterventionId(UUID interventionId);
}
