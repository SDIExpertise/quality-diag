package fr.qualitydiag.api.property;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PropertyRepository extends JpaRepository<Property, UUID> {
    Page<Property> findAll(Pageable pageable);
    List<Property> findByCustomerId(UUID customerId);
}
