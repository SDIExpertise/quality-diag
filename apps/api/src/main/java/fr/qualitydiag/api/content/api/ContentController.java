package fr.qualitydiag.api.content.api;

import fr.qualitydiag.api.content.ContentDiagnosticRepository;
import fr.qualitydiag.api.content.ContentInterventionRepository;
import fr.qualitydiag.api.content.FaqRepository;
import fr.qualitydiag.api.content.ReviewRepository;
import fr.qualitydiag.api.content.api.dto.ContentDiagnosticDetailDto;
import fr.qualitydiag.api.content.api.dto.ContentDiagnosticSummaryDto;
import fr.qualitydiag.api.content.api.dto.ContentInterventionDetailDto;
import fr.qualitydiag.api.content.api.dto.ContentInterventionSummaryDto;
import fr.qualitydiag.api.content.api.dto.FaqDto;
import fr.qualitydiag.api.content.api.dto.ReviewDto;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/v1/content")
public class ContentController {

    private final ContentDiagnosticRepository diagRepo;
    private final ContentInterventionRepository interventionRepo;
    private final FaqRepository faqRepo;
    private final ReviewRepository reviewRepo;

    public ContentController(ContentDiagnosticRepository diagRepo,
                             ContentInterventionRepository interventionRepo,
                             FaqRepository faqRepo,
                             ReviewRepository reviewRepo) {
        this.diagRepo = diagRepo;
        this.interventionRepo = interventionRepo;
        this.faqRepo = faqRepo;
        this.reviewRepo = reviewRepo;
    }

    @GetMapping("/diagnostics")
    @Transactional(readOnly = true)
    public List<ContentDiagnosticSummaryDto> listDiagnostics() {
        return diagRepo.findAllActive().stream()
                .map(ContentDiagnosticSummaryDto::from)
                .toList();
    }

    @GetMapping("/diagnostics/slugs")
    @Transactional(readOnly = true)
    public List<String> listDiagnosticSlugs() {
        return diagRepo.findAllActiveSlugs();
    }

    @GetMapping("/diagnostics/{slug}")
    @Transactional(readOnly = true)
    public ContentDiagnosticDetailDto getDiagnostic(@PathVariable String slug) {
        return diagRepo.findBySlugAndIsActiveTrue(slug)
                .map(ContentDiagnosticDetailDto::from)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Diagnostic introuvable : " + slug));
    }

    @GetMapping("/interventions")
    @Transactional(readOnly = true)
    public List<ContentInterventionSummaryDto> listInterventions() {
        return interventionRepo.findAllActive().stream()
                .map(ContentInterventionSummaryDto::from)
                .toList();
    }

    @GetMapping("/interventions/slugs")
    @Transactional(readOnly = true)
    public List<String> listInterventionSlugs() {
        return interventionRepo.findAllActiveSlugs();
    }

    @GetMapping("/interventions/{slug}")
    @Transactional(readOnly = true)
    public ContentInterventionDetailDto getIntervention(@PathVariable String slug) {
        return interventionRepo.findBySlugAndIsActiveTrue(slug)
                .map(ContentInterventionDetailDto::from)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Intervention introuvable : " + slug));
    }

    @GetMapping("/faqs")
    @Transactional(readOnly = true)
    public List<FaqDto> listFaqs(
            @RequestParam(defaultValue = "homepage") String context) {
        return faqRepo.findByContextActive(context).stream()
                .map(FaqDto::from)
                .toList();
    }

    @GetMapping("/reviews")
    @Transactional(readOnly = true)
    public List<ReviewDto> listReviews() {
        return reviewRepo.findAllActive().stream()
                .map(ReviewDto::from)
                .toList();
    }
}
