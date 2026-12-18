package fr.qualitydiag.api.qualification;

import fr.qualitydiag.api.content.ContentDiagnostic;
import fr.qualitydiag.api.content.ContentDiagnosticRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class QualificationService {

    private static final String SELECTED_BY_DEFAULT = "SELECTED_BY_DEFAULT";
    private static final String APPLICABLE = "APPLICABLE";
    private static final String TO_CONFIRM = "TO_CONFIRM";
    private static final String NOT_APPLICABLE = "NOT_APPLICABLE";

    public record EligibleDiagnosticDto(
            String slug,
            String name,
            String shortDescription,
            String status,
            String reason
    ) {}

    private final DiagnosticRuleRepository ruleRepository;
    private final ContentDiagnosticRepository contentRepository;

    public QualificationService(DiagnosticRuleRepository ruleRepository,
                                ContentDiagnosticRepository contentRepository) {
        this.ruleRepository = ruleRepository;
        this.contentRepository = contentRepository;
    }

    /**
     * Retourne les diagnostics éligibles pour le triplet (projectType, propertyType, buildYear).
     * Les règles sont évaluées dans l'ordre displayOrder ; la première règle correspondante
     * par slug détermine le statut. Les entrées NOT_APPLICABLE sont exclues du résultat.
     */
    public List<EligibleDiagnosticDto> getEligibleDiagnostics(String projectType,
                                                               String propertyType,
                                                               Integer buildYear) {

        List<DiagnosticRule> rules = ruleRepository.findAllByIsActiveTrueOrderByDisplayOrderAsc();

        // Première règle qui correspond, par slug
        Map<String, DiagnosticRule> firstMatchBySlug = new LinkedHashMap<>();

        for (DiagnosticRule rule : rules) {
            String slug = rule.getDiagnosticSlug();
            if (firstMatchBySlug.containsKey(slug)) {
                continue; // déjà déterminé pour ce slug
            }
            if (matches(rule, projectType, propertyType, buildYear)) {
                firstMatchBySlug.put(slug, rule);
            }
        }

        List<EligibleDiagnosticDto> result = new ArrayList<>();

        for (Map.Entry<String, DiagnosticRule> entry : firstMatchBySlug.entrySet()) {
            String slug = entry.getKey();
            DiagnosticRule rule = entry.getValue();

            if (NOT_APPLICABLE.equals(rule.getRuleStatus())) {
                continue; // exclure
            }

            Optional<ContentDiagnostic> content = contentRepository.findBySlugAndIsActiveTrue(slug);
            String name = content.map(ContentDiagnostic::getName).orElse(slug);
            String shortDescription = content.map(ContentDiagnostic::getShortDescription).orElse("");

            result.add(new EligibleDiagnosticDto(
                    slug,
                    name,
                    shortDescription,
                    rule.getRuleStatus(),
                    rule.getExplanation()
            ));
        }

        // Tri : SELECTED_BY_DEFAULT → APPLICABLE → TO_CONFIRM
        result.sort(Comparator.comparingInt(dto -> statusOrder(dto.status())));

        return result;
    }

    private boolean matches(DiagnosticRule rule,
                             String projectType,
                             String propertyType,
                             Integer buildYear) {
        // projectType doit figurer dans la liste (si la liste est vide, tous les types correspondent)
        List<String> ruleProjectTypes = rule.getProjectTypes();
        if (ruleProjectTypes != null && !ruleProjectTypes.isEmpty()) {
            if (projectType == null || !ruleProjectTypes.contains(projectType)) {
                return false;
            }
        }

        // propertyType : si la liste de la règle est non vide, doit correspondre
        List<String> rulePropertyTypes = rule.getPropertyTypes();
        if (rulePropertyTypes != null && !rulePropertyTypes.isEmpty()) {
            if (propertyType == null || !rulePropertyTypes.contains(propertyType)) {
                return false;
            }
        }

        // buildYearMax : buildYear <= buildYearMax
        if (rule.getBuildYearMax() != null && buildYear != null) {
            if (buildYear > rule.getBuildYearMax()) {
                return false;
            }
        }

        // buildYearMin : buildYear >= buildYearMin
        if (rule.getBuildYearMin() != null && buildYear != null) {
            if (buildYear < rule.getBuildYearMin()) {
                return false;
            }
        }

        return true;
    }

    private static int statusOrder(String status) {
        return switch (status) {
            case SELECTED_BY_DEFAULT -> 0;
            case APPLICABLE -> 1;
            case TO_CONFIRM -> 2;
            default -> 3;
        };
    }
}
