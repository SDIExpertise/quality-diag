package fr.qualitydiag.api.booking;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.util.List;

@Service
public class DiagnosticianSeedService {

    private static final Logger log = LoggerFactory.getLogger(DiagnosticianSeedService.class);

    private final DiagnosticianRepository diagnosticianRepository;
    private final AvailabilityRuleRepository availabilityRuleRepository;

    public DiagnosticianSeedService(DiagnosticianRepository diagnosticianRepository,
                                    AvailabilityRuleRepository availabilityRuleRepository) {
        this.diagnosticianRepository = diagnosticianRepository;
        this.availabilityRuleRepository = availabilityRuleRepository;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void seed() {
        if (diagnosticianRepository.count() > 0) {
            log.debug("DiagnosticianSeed: déjà initialisé, skip.");
            return;
        }

        Diagnostician d = new Diagnostician();
        d.setFullName("Quality'Diag");
        d.setEmail("contact@qualitydiag.fr");
        d.setActive(true);
        d.setCertifications(List.of(
                "dpe",
                "amiante",
                "plomb",
                "electricite",
                "gaz",
                "termites",
                "erp",
                "loi-carrez",
                "loi-boutin",
                "audit-energetique",
                "avant-travaux",
                "avant-demolition"
        ));
        diagnosticianRepository.save(d);

        // Lundi (1) à Vendredi (5), 08h00-18h00, créneaux de 120 minutes
        for (int dow = 1; dow <= 5; dow++) {
            AvailabilityRule rule = new AvailabilityRule();
            rule.setDiagnostician(d);
            rule.setDayOfWeek(dow);
            rule.setStartTime(LocalTime.of(8, 0));
            rule.setEndTime(LocalTime.of(18, 0));
            rule.setSlotDurationMinutes(120);
            rule.setActive(true);
            availabilityRuleRepository.save(rule);
        }

        log.info("DiagnosticianSeed: 1 diagnostiqueur et 5 règles de disponibilité créés.");
    }
}
