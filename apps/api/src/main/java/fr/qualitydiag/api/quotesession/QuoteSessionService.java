package fr.qualitydiag.api.quotesession;

import fr.qualitydiag.api.catalogue.Pack;
import fr.qualitydiag.api.catalogue.PackDiagnosticType;
import fr.qualitydiag.api.catalogue.PackDiagnosticTypeRepository;
import fr.qualitydiag.api.catalogue.PackRepository;
import fr.qualitydiag.api.content.ContentDiagnostic;
import fr.qualitydiag.api.content.ContentDiagnosticRepository;
import fr.qualitydiag.api.diagnostic.DiagnosticType;
import fr.qualitydiag.api.diagnostic.DiagnosticTypeRepository;
import fr.qualitydiag.api.geography.Commune;
import fr.qualitydiag.api.geography.CommuneRepository;
import fr.qualitydiag.api.geography.coverage.CoverageService;
import fr.qualitydiag.api.pricing.PricingSimulationService;
import fr.qualitydiag.api.qualification.QualificationService;
import fr.qualitydiag.api.quotesession.api.dto.EstimateResponseDto;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class QuoteSessionService {

    public record CreateResult(QuoteSession session, String rawToken) {}

    private final QuoteSessionRepository repository;
    private final QuoteSessionTokenService tokenService;
    private final CommuneRepository communeRepository;
    private final CoverageService coverageService;
    private final QualificationService qualificationService;
    private final PricingSimulationService pricingSimulationService;
    private final ContentDiagnosticRepository contentDiagnosticRepository;
    private final PackRepository packRepository;
    private final PackDiagnosticTypeRepository packDiagnosticTypeRepository;
    private final DiagnosticTypeRepository diagnosticTypeRepository;

    public QuoteSessionService(QuoteSessionRepository repository,
                               QuoteSessionTokenService tokenService,
                               CommuneRepository communeRepository,
                               CoverageService coverageService,
                               QualificationService qualificationService,
                               PricingSimulationService pricingSimulationService,
                               ContentDiagnosticRepository contentDiagnosticRepository,
                               PackRepository packRepository,
                               PackDiagnosticTypeRepository packDiagnosticTypeRepository,
                               DiagnosticTypeRepository diagnosticTypeRepository) {
        this.repository = repository;
        this.tokenService = tokenService;
        this.communeRepository = communeRepository;
        this.coverageService = coverageService;
        this.qualificationService = qualificationService;
        this.pricingSimulationService = pricingSimulationService;
        this.contentDiagnosticRepository = contentDiagnosticRepository;
        this.packRepository = packRepository;
        this.packDiagnosticTypeRepository = packDiagnosticTypeRepository;
        this.diagnosticTypeRepository = diagnosticTypeRepository;
    }

    @Transactional
    public CreateResult create(ProjectType projectType, UUID communeId, String source) {
        if (projectType == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "projectType requis");
        }
        if (communeId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "communeId requis");
        }
        CoverageService.CoverageResult coverage = coverageService.check(communeId);
        if (!coverage.covered()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Commune hors zone d'intervention : " + coverage.reason().name());
        }
        Commune commune = coverage.commune()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commune introuvable"));

        String rawToken = tokenService.issueRawToken();
        QuoteSession session = new QuoteSession();
        session.setPublicTokenHash(tokenService.hash(rawToken));
        session.setProjectType(projectType);
        session.setCommune(commune);
        if (commune.getPostalCodes() != null && commune.getPostalCodes().length > 0) {
            session.setPostalCode(commune.getPostalCodes()[0]);
        }
        session.setSource(source);
        repository.save(session);
        return new CreateResult(session, rawToken);
    }

    @Transactional(readOnly = true)
    public Optional<QuoteSession> findByRawToken(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) return Optional.empty();
        return repository.findByPublicTokenHash(tokenService.hash(rawToken));
    }

    @Transactional
    public QuoteSession getActive(String rawToken) {
        QuoteSession s = findByRawToken(rawToken)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session introuvable"));
        if (!s.isActive()) {
            throw new ResponseStatusException(HttpStatus.GONE, "Session expirée");
        }
        return s;
    }

    /**
     * Returns a session by raw token regardless of status, as long as it exists
     * and has not been purged. Used by the booking engine which must be accessible
     * from QUALIFIED sessions (after contact details are saved).
     */
    @Transactional(readOnly = true)
    public QuoteSession getByToken(String rawToken) {
        return findByRawToken(rawToken)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session introuvable"));
    }

    @Transactional
    public QuoteSession update(String rawToken, ProjectType newProjectType, UUID newCommuneId) {
        QuoteSession s = getActive(rawToken);
        if (s.getStatus() != QuoteSessionStatus.IN_PROGRESS) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Session non modifiable");
        }
        if (newProjectType != null) {
            s.setProjectType(newProjectType);
        }
        if (newCommuneId != null && !newCommuneId.equals(
                s.getCommune() != null ? s.getCommune().getId() : null)) {
            CoverageService.CoverageResult coverage = coverageService.check(newCommuneId);
            if (!coverage.covered()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Commune hors zone d'intervention : " + coverage.reason().name());
            }
            Commune commune = coverage.commune().orElseThrow();
            s.setCommune(commune);
            if (commune.getPostalCodes() != null && commune.getPostalCodes().length > 0) {
                s.setPostalCode(commune.getPostalCodes()[0]);
            }
        }
        return s;
    }

    @Transactional
    public void abandon(String rawToken) {
        findByRawToken(rawToken).ifPresent(s -> {
            if (s.getStatus() == QuoteSessionStatus.IN_PROGRESS) {
                s.setStatus(QuoteSessionStatus.ABANDONED);
            }
        });
    }

    // ── Sprint 3 — Qualification ──────────────────────────────────────────────

    @Transactional
    public QuoteSession saveProperty(String rawToken,
                                     String propertyType,
                                     Integer surfaceSqm,
                                     Integer buildYear,
                                     String occupation,
                                     String notes) {
        QuoteSession s = getActive(rawToken);
        Map<String, Object> details = new HashMap<>();
        if (propertyType != null)  details.put("propertyType", propertyType);
        if (surfaceSqm != null)    details.put("surfaceSqm", surfaceSqm);
        if (buildYear != null)     details.put("buildYear", buildYear);
        if (occupation != null)    details.put("occupation", occupation);
        if (notes != null)         details.put("notes", notes);
        s.setPropertyDetails(details);
        s.setCurrentStep("DIAGNOSTICS");
        return s;
    }

    @Transactional(readOnly = true)
    public List<QualificationService.EligibleDiagnosticDto> getEligibleDiagnostics(String rawToken) {
        QuoteSession s = getActive(rawToken);
        Map<String, Object> details = s.getPropertyDetails();

        String projectType = s.getProjectType().name();
        String propertyType = details != null ? (String) details.get("propertyType") : null;
        Integer buildYear = null;
        if (details != null && details.get("buildYear") instanceof Number n) {
            buildYear = n.intValue();
        }

        return qualificationService.getEligibleDiagnostics(projectType, propertyType, buildYear);
    }

    @Transactional
    public QuoteSession saveSelectedDiagnostics(String rawToken, List<String> slugs) {
        QuoteSession s = getActive(rawToken);
        s.setSelectedDiagSlugs(slugs != null ? slugs : new ArrayList<>());
        s.setCurrentStep("ESTIMATE");
        return s;
    }

    @Transactional
    public EstimateResponseDto createEstimate(String rawToken) {
        return createEstimate(rawToken, null, null);
    }

    @Transactional
    public EstimateResponseDto createEstimate(String rawToken, String packSlug, String paymentMode) {
        QuoteSession s = getActive(rawToken);

        List<String> slugs = s.getSelectedDiagSlugs();

        // Si un pack est sélectionné, utiliser ses diagnostics
        if (packSlug != null && !packSlug.isBlank()) {
            slugs = resolvePackSlugs(packSlug);
            s.setSelectedPackSlug(packSlug);
        }

        if (slugs == null || slugs.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Aucun diagnostic sélectionné");
        }

        Integer surfaceSqm = null;
        Map<String, Object> details = s.getPropertyDetails();
        if (details != null && details.get("surfaceSqm") instanceof Number n) {
            surfaceSqm = n.intValue();
        }

        PricingSimulationService.MultiEstimate multi =
                pricingSimulationService.estimateMulti(slugs, surfaceSqm);

        // Remise paiement en ligne -5%
        List<String> caveats = new ArrayList<>(multi.caveats());
        int total = multi.totalEurCents();
        boolean onlinePayment = "ONLINE".equalsIgnoreCase(paymentMode);
        if (onlinePayment) {
            int discount = (total * 5) / 100;
            total = total - discount;
            caveats.add(0, "Remise paiement en ligne -5% appliquée.");
        }

        if (paymentMode != null && !paymentMode.isBlank()) {
            s.setPaymentMode(paymentMode);
        }

        // Enrichir les items avec le nom du contenu
        List<EstimateResponseDto.EstimateItemDto> items = multi.items().stream()
                .map(item -> {
                    String name = contentDiagnosticRepository
                            .findBySlugAndIsActiveTrue(item.slug())
                            .map(ContentDiagnostic::getName)
                            .orElse(item.slug());
                    return new EstimateResponseDto.EstimateItemDto(
                            item.slug(),
                            name,
                            item.priceEurCents(),
                            item.label(),
                            item.isEstimate()
                    );
                })
                .toList();

        // Sauvegarder le snapshot dans la session
        Map<String, Object> snapshot = new HashMap<>();
        snapshot.put("subtotalEurCents", multi.subtotalEurCents());
        snapshot.put("totalEurCents", total);
        snapshot.put("isFirm", multi.isFirm());
        snapshot.put("caveats", caveats);
        snapshot.put("slugs", slugs);
        snapshot.put("paymentMode", paymentMode != null ? paymentMode : "MANUAL");
        s.setEstimateSnapshot(snapshot);
        s.setCurrentStep("CONTACT");

        return new EstimateResponseDto(
                items,
                multi.subtotalEurCents(),
                total,
                multi.isFirm(),
                caveats
        );
    }

    @Transactional
    public QuoteSession updatePackSelection(String rawToken, String packSlug,
                                            String paymentMode, String fullAddress) {
        QuoteSession s = getActive(rawToken);
        if (packSlug != null) s.setSelectedPackSlug(packSlug.isBlank() ? null : packSlug);
        if (paymentMode != null && !paymentMode.isBlank()) s.setPaymentMode(paymentMode);
        if (fullAddress != null && !fullAddress.isBlank()) s.setFullAddress(fullAddress);
        return s;
    }

    private List<String> resolvePackSlugs(String packSlug) {
        Map<UUID, String> idToSlug = diagnosticTypeRepository.findByIsActiveTrueOrderBySortOrder()
                .stream()
                .collect(Collectors.toMap(DiagnosticType::getId, DiagnosticType::getSlug));

        return packRepository.findAllByOrderBySortOrderAsc().stream()
                .filter(p -> packSlug.equals(p.getSlug()))
                .findFirst()
                .map(pack -> packDiagnosticTypeRepository
                        .findByIdPackIdOrderBySortOrderAsc(pack.getId())
                        .stream()
                        .map(pdt -> idToSlug.get(pdt.getId().getDiagnosticTypeId()))
                        .filter(s -> s != null)
                        .toList())
                .orElse(List.of());
    }

    @Transactional
    public QuoteSession saveContactDetails(String rawToken,
                                           String firstName,
                                           String lastName,
                                           String email,
                                           String phone,
                                           boolean consent) {
        QuoteSession s = getActive(rawToken);
        Map<String, Object> contact = new HashMap<>();
        if (firstName != null) contact.put("firstName", firstName);
        if (lastName != null)  contact.put("lastName", lastName);
        if (email != null)     contact.put("email", email);
        if (phone != null)     contact.put("phone", phone);
        contact.put("consent", consent);
        s.setContactDetails(contact);
        s.setCurrentStep("CONFIRMATION");
        s.setStatus(QuoteSessionStatus.QUALIFIED);
        return s;
    }
}
