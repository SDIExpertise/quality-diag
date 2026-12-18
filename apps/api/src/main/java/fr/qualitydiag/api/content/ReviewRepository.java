package fr.qualitydiag.api.content;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.UUID;

public interface ReviewRepository extends JpaRepository<Review, UUID> {

    @Query("SELECT r FROM Review r WHERE r.isActive = true ORDER BY r.displayOrder ASC")
    List<Review> findAllActive();

    long countByIsActiveTrue();
}
