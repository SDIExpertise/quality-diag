package fr.qualitydiag.api.geography.api;

import fr.qualitydiag.api.geography.Commune;
import fr.qualitydiag.api.geography.CommuneRepository;
import fr.qualitydiag.api.geography.DepartmentRepository;
import fr.qualitydiag.api.geography.GeographyImportService;
import fr.qualitydiag.api.geography.api.dto.CommuneSummaryDto;
import fr.qualitydiag.api.geography.api.dto.CoverageCheckRequest;
import fr.qualitydiag.api.geography.api.dto.CoverageCheckResponseDto;
import fr.qualitydiag.api.geography.coverage.CoverageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.Comparator;
import java.util.List;

@RestController
@RequestMapping("/api/v1/geography")
@Tag(name = "Geography", description = "Recherche de communes IDF et vérification de couverture")
public class GeographyController {

    private static final int MAX_LIMIT = 10;

    private final CommuneRepository communeRepository;
    private final CoverageService coverageService;
    private final DepartmentRepository departmentRepository;

    public GeographyController(CommuneRepository communeRepository,
                               CoverageService coverageService,
                               DepartmentRepository departmentRepository) {
        this.communeRepository = communeRepository;
        this.coverageService = coverageService;
        this.departmentRepository = departmentRepository;
    }

    record DepartmentSummaryDto(String code, String name, long communeCount) {}

    @GetMapping("/departments")
    @Operation(summary = "Liste des départements actifs avec le nombre de communes couvertes")
    public List<DepartmentSummaryDto> listDepartments() {
        return departmentRepository.findAll().stream()
                .filter(d -> d.isActive())
                .map(d -> new DepartmentSummaryDto(
                        d.getCode(),
                        d.getName(),
                        communeRepository.countByDepartment_CodeAndIsActiveTrue(d.getCode())))
                .sorted(java.util.Comparator.comparing(DepartmentSummaryDto::code))
                .toList();
    }

    @GetMapping("/communes/search")
    @Operation(summary = "Recherche de communes par nom (accent-insensible) ou code postal")
    public List<CommuneSummaryDto> searchCommunes(
            @RequestParam("q") String query,
            @RequestParam(value = "limit", required = false, defaultValue = "10") int limit
    ) {
        if (query == null) return Collections.emptyList();
        String trimmed = query.trim();
        if (trimmed.length() < 2) return Collections.emptyList();
        int capped = Math.max(1, Math.min(MAX_LIMIT, limit));

        List<Commune> results;
        if (trimmed.matches("^\\d{2,5}$")) {
            results = communeRepository.searchByPostalCodePrefix(trimmed + "%", capped);
        } else {
            String normalized = GeographyImportService.normalize(trimmed);
            results = communeRepository.searchByNamePrefix(normalized + "%", PageRequest.of(0, capped));
        }
        return results.stream().map(CommuneSummaryDto::from).toList();
    }

    @GetMapping("/communes/by-insee/{inseeCode}")
    @Operation(summary = "Résout une commune depuis son code INSEE (pour l'autocomplétion d'adresse BAN)")
    public ResponseEntity<CommuneSummaryDto> getByInseeCode(@PathVariable String inseeCode) {
        return communeRepository.findByInseeCode(inseeCode)
                .map(CommuneSummaryDto::from)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/coverage/check")
    @Operation(summary = "Vérifie si Quality'Diag intervient dans la commune donnée")
    public ResponseEntity<CoverageCheckResponseDto> checkCoverage(@Valid @RequestBody CoverageCheckRequest req) {
        CoverageService.CoverageResult result = coverageService.check(req.communeId());
        CommuneSummaryDto communeDto = result.commune().map(CommuneSummaryDto::from).orElse(null);

        String message = switch (result.reason()) {
            case COVERED -> "Bonne nouvelle ! Nous intervenons dans votre secteur.";
            case COMMUNE_NOT_FOUND -> "Commune introuvable. Vérifiez votre saisie.";
            case COMMUNE_INACTIVE, DEPARTMENT_INACTIVE, OUT_OF_COVERAGE ->
                    "Nous n'intervenons pas encore dans cette commune. Contactez-nous pour étudier votre demande.";
        };

        CoverageCheckResponseDto body = new CoverageCheckResponseDto(
                result.covered(),
                result.reason().name(),
                communeDto,
                message
        );
        return ResponseEntity.ok(body);
    }
}
