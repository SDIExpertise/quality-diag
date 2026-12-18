package fr.qualitydiag.api.quotesession.api;

import fr.qualitydiag.api.catalogue.PackRecommendationService;
import fr.qualitydiag.api.catalogue.dto.PackRecommendationDto;
import fr.qualitydiag.api.qualification.QualificationService;
import fr.qualitydiag.api.quotesession.QuoteSession;
import fr.qualitydiag.api.quotesession.QuoteSessionService;
import fr.qualitydiag.api.quotesession.QuoteSessionTokenService;
import fr.qualitydiag.api.quotesession.api.dto.ContactDetailsRequest;
import fr.qualitydiag.api.quotesession.api.dto.CreateQuoteSessionRequest;
import fr.qualitydiag.api.quotesession.api.dto.CreateQuoteSessionResponseDto;
import fr.qualitydiag.api.quotesession.api.dto.EstimateRequestDto;
import fr.qualitydiag.api.quotesession.api.dto.EstimateResponseDto;
import fr.qualitydiag.api.quotesession.api.dto.QuoteSessionResponseDto;
import fr.qualitydiag.api.quotesession.api.dto.SavePropertyRequest;
import fr.qualitydiag.api.quotesession.api.dto.SelectDiagnosticsRequest;
import fr.qualitydiag.api.quotesession.api.dto.UpdatePackRequest;
import fr.qualitydiag.api.quotesession.api.dto.UpdateQuoteSessionRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/v1/quote-sessions")
@Tag(name = "QuoteSession", description = "Parcours de devis sans compte client (token opaque en cookie)")
public class QuoteSessionController {

    private final QuoteSessionService service;
    private final PackRecommendationService packRecommendationService;

    @Value("${app.cookies.secure:true}")
    private boolean cookieSecure;

    @Value("${app.cookies.same-site:Lax}")
    private String sameSite;

    public QuoteSessionController(QuoteSessionService service,
                                   PackRecommendationService packRecommendationService) {
        this.service = service;
        this.packRecommendationService = packRecommendationService;
    }

    @PostMapping
    @Operation(summary = "Crée un parcours de devis à partir d'un projet et d'une commune couverte")
    public ResponseEntity<CreateQuoteSessionResponseDto> create(
            @Valid @RequestBody CreateQuoteSessionRequest req,
            HttpServletResponse response
    ) {
        QuoteSessionService.CreateResult result = service.create(req.projectType(), req.communeId(), req.source());
        writeTokenCookie(response, result.rawToken());

        CreateQuoteSessionResponseDto body = new CreateQuoteSessionResponseDto(
                QuoteSessionResponseDto.from(result.session()),
                result.rawToken()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(body);
    }

    @GetMapping("/current")
    @Operation(summary = "Récupère la session courante à partir du cookie")
    public ResponseEntity<QuoteSessionResponseDto> getCurrent(HttpServletRequest request) {
        String rawToken = readTokenCookie(request);
        if (rawToken == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Session absente");
        }
        QuoteSession s = service.getActive(rawToken);
        return ResponseEntity.ok(QuoteSessionResponseDto.from(s));
    }

    @PatchMapping("/current")
    @Operation(summary = "Met à jour le projet ou la commune de la session courante")
    public ResponseEntity<QuoteSessionResponseDto> updateCurrent(
            HttpServletRequest request,
            @RequestBody UpdateQuoteSessionRequest body
    ) {
        String rawToken = readTokenCookie(request);
        if (rawToken == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Session absente");
        }
        QuoteSession s = service.update(rawToken, body.projectType(), body.communeId());
        return ResponseEntity.ok(QuoteSessionResponseDto.from(s));
    }

    @DeleteMapping("/current")
    @Operation(summary = "Abandonne la session courante et supprime le cookie")
    public ResponseEntity<Void> deleteCurrent(HttpServletRequest request, HttpServletResponse response) {
        String rawToken = readTokenCookie(request);
        if (rawToken != null) {
            service.abandon(rawToken);
        }
        clearTokenCookie(response);
        return ResponseEntity.noContent().build();
    }

    // ── Sprint 3 — Qualification ──────────────────────────────────────────────

    @PostMapping("/current/property")
    @Operation(summary = "Enregistre les détails du bien (type, surface, année, occupation)")
    public ResponseEntity<QuoteSessionResponseDto> saveProperty(
            HttpServletRequest request,
            @Valid @RequestBody SavePropertyRequest body
    ) {
        String rawToken = requireToken(request);
        QuoteSession s = service.saveProperty(
                rawToken,
                body.propertyType(),
                body.surfaceSqm(),
                body.buildYear(),
                body.occupation(),
                body.notes()
        );
        return ResponseEntity.ok(QuoteSessionResponseDto.from(s));
    }

    @GetMapping("/current/eligible-diagnostics")
    @Operation(summary = "Retourne les diagnostics éligibles selon le projet et le bien")
    public ResponseEntity<List<QualificationService.EligibleDiagnosticDto>> getEligibleDiagnostics(
            HttpServletRequest request
    ) {
        String rawToken = requireToken(request);
        List<QualificationService.EligibleDiagnosticDto> result =
                service.getEligibleDiagnostics(rawToken);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/current/diagnostics")
    @Operation(summary = "Enregistre la liste des diagnostics sélectionnés par le client")
    public ResponseEntity<QuoteSessionResponseDto> saveSelectedDiagnostics(
            HttpServletRequest request,
            @Valid @RequestBody SelectDiagnosticsRequest body
    ) {
        String rawToken = requireToken(request);
        QuoteSession s = service.saveSelectedDiagnostics(rawToken, body.slugs());
        return ResponseEntity.ok(QuoteSessionResponseDto.from(s));
    }

    @PostMapping("/current/estimate")
    @Operation(summary = "Calcule et persiste l'estimation tarifaire de la session")
    public ResponseEntity<EstimateResponseDto> createEstimate(
            HttpServletRequest request,
            @RequestBody(required = false) EstimateRequestDto body
    ) {
        String rawToken = requireToken(request);
        String packSlug = body != null ? body.packSlug() : null;
        String paymentMode = body != null ? body.paymentMode() : null;
        EstimateResponseDto estimate = service.createEstimate(rawToken, packSlug, paymentMode);
        return ResponseEntity.ok(estimate);
    }

    @GetMapping("/current/pack-recommendations")
    @Operation(summary = "Retourne les packs recommandés selon les diagnostics éligibles de la session")
    public ResponseEntity<List<PackRecommendationDto>> getPackRecommendations(HttpServletRequest request) {
        String rawToken = requireToken(request);
        QuoteSession s = service.getActive(rawToken);

        List<String> selectedSlugs = s.getSelectedDiagSlugs() != null
                ? s.getSelectedDiagSlugs() : List.of();

        List<QualificationService.EligibleDiagnosticDto> eligible =
                service.getEligibleDiagnostics(rawToken);
        List<String> eligibleSlugs = eligible.stream()
                .map(QualificationService.EligibleDiagnosticDto::slug)
                .toList();

        Integer surfaceSqm = null;
        if (s.getPropertyDetails() != null
                && s.getPropertyDetails().get("surfaceSqm") instanceof Number n) {
            surfaceSqm = n.intValue();
        }

        List<PackRecommendationDto> recommendations =
                packRecommendationService.recommend(selectedSlugs, eligibleSlugs, surfaceSqm);
        return ResponseEntity.ok(recommendations);
    }

    @PatchMapping("/current/pack")
    @Operation(summary = "Enregistre la sélection de pack, le mode de paiement et l'adresse complète")
    public ResponseEntity<QuoteSessionResponseDto> updatePack(
            HttpServletRequest request,
            @RequestBody UpdatePackRequest body
    ) {
        String rawToken = requireToken(request);
        QuoteSession s = service.updatePackSelection(
                rawToken, body.packSlug(), body.paymentMode(), body.fullAddress());
        return ResponseEntity.ok(QuoteSessionResponseDto.from(s));
    }

    @PostMapping("/current/contact")
    @Operation(summary = "Enregistre les coordonnées du contact et finalise la session")
    public ResponseEntity<QuoteSessionResponseDto> saveContact(
            HttpServletRequest request,
            @Valid @RequestBody ContactDetailsRequest body
    ) {
        String rawToken = requireToken(request);
        QuoteSession s = service.saveContactDetails(
                rawToken,
                body.firstName(),
                body.lastName(),
                body.email(),
                body.phone(),
                body.consent()
        );
        return ResponseEntity.ok(QuoteSessionResponseDto.from(s));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private String requireToken(HttpServletRequest request) {
        String rawToken = readTokenCookie(request);
        if (rawToken == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Session absente");
        }
        return rawToken;
    }

    private void writeTokenCookie(HttpServletResponse response, String rawToken) {
        String header = String.format(
                "%s=%s; Path=/; Max-Age=%d; HttpOnly; SameSite=%s%s",
                QuoteSessionTokenService.COOKIE_NAME,
                rawToken,
                QuoteSessionTokenService.COOKIE_MAX_AGE_SECONDS,
                sameSite,
                cookieSecure ? "; Secure" : ""
        );
        response.addHeader("Set-Cookie", header);
    }

    private void clearTokenCookie(HttpServletResponse response) {
        String header = String.format(
                "%s=; Path=/; Max-Age=0; HttpOnly; SameSite=%s%s",
                QuoteSessionTokenService.COOKIE_NAME,
                sameSite,
                cookieSecure ? "; Secure" : ""
        );
        response.addHeader("Set-Cookie", header);
    }

    private String readTokenCookie(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) return null;
        for (Cookie c : cookies) {
            if (QuoteSessionTokenService.COOKIE_NAME.equals(c.getName())) {
                return c.getValue();
            }
        }
        return null;
    }
}
