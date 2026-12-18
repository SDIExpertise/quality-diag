package fr.qualitydiag.api.geography.coverage;

import fr.qualitydiag.api.geography.Commune;
import fr.qualitydiag.api.geography.CommuneRepository;
import fr.qualitydiag.api.geography.CoverageStatus;
import fr.qualitydiag.api.geography.CoverageZoneRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class CoverageService {

    public enum CoverageReason {
        COVERED,
        COMMUNE_NOT_FOUND,
        COMMUNE_INACTIVE,
        DEPARTMENT_INACTIVE,
        OUT_OF_COVERAGE
    }

    public record CoverageResult(boolean covered, CoverageReason reason, Optional<Commune> commune) {
        public static CoverageResult covered(Commune c) {
            return new CoverageResult(true, CoverageReason.COVERED, Optional.of(c));
        }
        public static CoverageResult notCovered(CoverageReason reason, Commune c) {
            return new CoverageResult(false, reason, Optional.ofNullable(c));
        }
    }

    private final CommuneRepository communeRepository;
    private final CoverageZoneRepository coverageZoneRepository;

    public CoverageService(CommuneRepository communeRepository,
                           CoverageZoneRepository coverageZoneRepository) {
        this.communeRepository = communeRepository;
        this.coverageZoneRepository = coverageZoneRepository;
    }

    @Transactional(readOnly = true)
    public CoverageResult check(UUID communeId) {
        Optional<Commune> opt = communeRepository.findById(communeId);
        if (opt.isEmpty()) {
            return CoverageResult.notCovered(CoverageReason.COMMUNE_NOT_FOUND, null);
        }
        Commune commune = opt.get();

        if (!commune.isActive()) {
            return CoverageResult.notCovered(CoverageReason.COMMUNE_INACTIVE, commune);
        }
        if (!commune.getDepartment().isActive()) {
            return CoverageResult.notCovered(CoverageReason.DEPARTMENT_INACTIVE, commune);
        }

        // Override explicite via coverage_zone_communes : la priorité la plus haute l'emporte.
        List<Boolean> overrides = coverageZoneRepository.findOverridesForCommune(commune.getId());
        if (!overrides.isEmpty()) {
            boolean topIsCovered = overrides.get(0);
            return topIsCovered
                    ? CoverageResult.covered(commune)
                    : CoverageResult.notCovered(CoverageReason.OUT_OF_COVERAGE, commune);
        }

        // Fallback statut par défaut porté par la commune
        if (commune.getCoverageStatus() == CoverageStatus.COVERED) {
            return CoverageResult.covered(commune);
        }
        return CoverageResult.notCovered(CoverageReason.OUT_OF_COVERAGE, commune);
    }
}
