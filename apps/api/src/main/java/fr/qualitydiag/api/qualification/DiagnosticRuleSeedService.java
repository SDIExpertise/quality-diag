package fr.qualitydiag.api.qualification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DiagnosticRuleSeedService {

    private static final Logger log = LoggerFactory.getLogger(DiagnosticRuleSeedService.class);

    private static final String SELECTED_BY_DEFAULT = "SELECTED_BY_DEFAULT";
    private static final String TO_CONFIRM = "TO_CONFIRM";
    private static final String NOT_APPLICABLE = "NOT_APPLICABLE";

    private final DiagnosticRuleRepository repository;

    public DiagnosticRuleSeedService(DiagnosticRuleRepository repository) {
        this.repository = repository;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void seed() {
        if (repository.count() > 0) {
            log.info("DiagnosticRuleSeedService: règles déjà présentes, seed ignoré.");
            return;
        }

        log.info("DiagnosticRuleSeedService: initialisation des règles de qualification...");

        int order = 0;

        // ── DPE ──────────────────────────────────────────────────────────────
        order = save(order, "dpe",
                List.of("SALE", "RENT", "RENOVATION"), List.of(),
                null, null,
                SELECTED_BY_DEFAULT,
                "DPE obligatoire pour toute vente ou location.");

        order = save(order, "dpe",
                List.of("PURCHASE", "OTHER"), List.of(),
                null, null,
                TO_CONFIRM,
                "DPE recommandé pour évaluer la performance énergétique.");

        // ── Amiante ──────────────────────────────────────────────────────────
        order = save(order, "amiante",
                List.of("SALE", "RENT"), List.of("MAISON", "APPARTEMENT", "LOCAL"),
                1997, null,
                SELECTED_BY_DEFAULT,
                "Obligatoire pour les biens construits avant juillet 1997.");

        order = save(order, "amiante",
                List.of("RENOVATION", "DEMOLITION"), List.of(),
                1997, null,
                SELECTED_BY_DEFAULT,
                "Repérage amiante avant travaux obligatoire (avant 1997).");

        order = save(order, "amiante",
                List.of("SALE", "RENT"), List.of(),
                null, 1997,
                NOT_APPLICABLE,
                "Non applicable pour les biens construits après juillet 1997.");

        // ── Plomb (CREP) ──────────────────────────────────────────────────────
        order = save(order, "plomb",
                List.of("SALE", "RENT"), List.of(),
                1949, null,
                SELECTED_BY_DEFAULT,
                "Obligatoire pour les biens construits avant 1949.");

        order = save(order, "plomb",
                List.of("SALE", "RENT"), List.of(),
                null, 1949,
                NOT_APPLICABLE,
                "Non applicable pour les biens construits après 1949.");

        // ── Électricité ───────────────────────────────────────────────────────
        order = save(order, "electricite",
                List.of("SALE", "RENT"), List.of(),
                2010, null,
                SELECTED_BY_DEFAULT,
                "Obligatoire si l'installation a plus de 15 ans.");

        order = save(order, "electricite",
                List.of("SALE", "RENT"), List.of(),
                null, 2010,
                TO_CONFIRM,
                "À confirmer selon la date de l'installation.");

        // ── Gaz ───────────────────────────────────────────────────────────────
        order = save(order, "gaz",
                List.of("SALE", "RENT"), List.of("MAISON", "APPARTEMENT"),
                2010, null,
                SELECTED_BY_DEFAULT,
                "Obligatoire si l'installation gaz a plus de 15 ans.");

        order = save(order, "gaz",
                List.of("SALE", "RENT"), List.of(),
                null, 2010,
                TO_CONFIRM,
                "À confirmer selon l'installation.");

        // ── Termites ──────────────────────────────────────────────────────────
        order = save(order, "termites",
                List.of("SALE"), List.of(),
                null, null,
                TO_CONFIRM,
                "Obligatoire dans les communes soumises à arrêté préfectoral termites.");

        // ── ERP ───────────────────────────────────────────────────────────────
        order = save(order, "erp",
                List.of("SALE", "RENT"), List.of(),
                null, null,
                SELECTED_BY_DEFAULT,
                "État des Risques et Pollutions obligatoire à chaque mutation.");

        // ── Loi Carrez ────────────────────────────────────────────────────────
        order = save(order, "loi-carrez",
                List.of("SALE"), List.of("APPARTEMENT", "LOCAL"),
                null, null,
                SELECTED_BY_DEFAULT,
                "Obligatoire pour toute vente en copropriété.");

        order = save(order, "loi-carrez",
                List.of("SALE"), List.of("MAISON"),
                null, null,
                NOT_APPLICABLE,
                "Non applicable pour les maisons individuelles hors copropriété.");

        // ── Loi Boutin ────────────────────────────────────────────────────────
        order = save(order, "loi-boutin",
                List.of("RENT"), List.of("APPARTEMENT", "MAISON"),
                null, null,
                SELECTED_BY_DEFAULT,
                "Mesurage Boutin obligatoire pour tout bail d'habitation.");

        // ── Audit énergétique ─────────────────────────────────────────────────
        order = save(order, "audit-energetique",
                List.of("SALE", "RENOVATION"), List.of("MAISON"),
                null, null,
                TO_CONFIRM,
                "Obligatoire pour les maisons classées F ou G depuis 2023.");

        log.info("DiagnosticRuleSeedService: {} règles créées.", order);
    }

    private int save(int order,
                     String slug,
                     List<String> projectTypes,
                     List<String> propertyTypes,
                     Integer buildYearMax,
                     Integer buildYearMin,
                     String status,
                     String explanation) {
        DiagnosticRule rule = new DiagnosticRule();
        rule.setDiagnosticSlug(slug);
        rule.setProjectTypes(projectTypes);
        rule.setPropertyTypes(propertyTypes);
        rule.setBuildYearMax(buildYearMax);
        rule.setBuildYearMin(buildYearMin);
        rule.setRuleStatus(status);
        rule.setExplanation(explanation);
        rule.setActive(true);
        rule.setDisplayOrder(order);
        repository.save(rule);
        return order + 1;
    }
}
