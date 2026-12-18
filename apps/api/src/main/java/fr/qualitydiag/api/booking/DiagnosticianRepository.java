package fr.qualitydiag.api.booking;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DiagnosticianRepository extends JpaRepository<Diagnostician, UUID> {

    List<Diagnostician> findAllByIsActiveTrueOrderByFullNameAsc();
}
