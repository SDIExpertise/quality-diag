package fr.qualitydiag.api.dossier;

import fr.qualitydiag.api.common.exception.ResourceNotFoundException;
import fr.qualitydiag.api.intervention.Intervention;
import fr.qualitydiag.api.intervention.InterventionDiagnostic;
import fr.qualitydiag.api.intervention.InterventionRepository;
import fr.qualitydiag.api.intervention.InterventionStatus;
import fr.qualitydiag.api.invoice.Invoice;
import fr.qualitydiag.api.invoice.InvoiceRepository;
import fr.qualitydiag.api.quote.Quote;
import fr.qualitydiag.api.quote.QuoteRepository;
import fr.qualitydiag.api.report.Report;
import fr.qualitydiag.api.report.ReportRepository;
import fr.qualitydiag.api.report.ReportStatus;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class DossierTokenService {

    public record DocumentFile(String filePath, String filename) {}

    private final DossierAccessTokenRepository tokenRepository;
    private final InterventionRepository interventionRepository;
    private final QuoteRepository quoteRepository;
    private final InvoiceRepository invoiceRepository;
    private final ReportRepository reportRepository;

    public DossierTokenService(DossierAccessTokenRepository tokenRepository,
                               InterventionRepository interventionRepository,
                               QuoteRepository quoteRepository,
                               InvoiceRepository invoiceRepository,
                               ReportRepository reportRepository) {
        this.tokenRepository = tokenRepository;
        this.interventionRepository = interventionRepository;
        this.quoteRepository = quoteRepository;
        this.invoiceRepository = invoiceRepository;
        this.reportRepository = reportRepository;
    }

    @Transactional
    public UUID generateToken(UUID interventionId) {
        interventionRepository.findById(interventionId)
                .orElseThrow(() -> new ResourceNotFoundException("Intervention", interventionId));

        return tokenRepository.findValidByInterventionId(interventionId)
                .map(DossierAccessToken::getToken)
                .orElseGet(() -> {
                    DossierAccessToken dat = new DossierAccessToken();
                    dat.setInterventionId(interventionId);
                    return tokenRepository.save(dat).getToken();
                });
    }

    @Transactional(readOnly = true)
    public DossierView getByToken(UUID token) {
        DossierAccessToken dat = tokenRepository.findByToken(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Dossier introuvable"));

        if (!dat.isValid()) {
            throw new ResponseStatusException(HttpStatus.GONE, "Ce lien a expiré");
        }

        Intervention intervention = interventionRepository.findById(dat.getInterventionId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Dossier introuvable"));

        // Property
        DossierView.PropertyInfo propertyInfo = null;
        if (intervention.getProperty() != null) {
            var p = intervention.getProperty();
            propertyInfo = new DossierView.PropertyInfo(
                    p.getType() != null ? p.getType().name() : null,
                    p.getAddressLine1(), p.getAddressLine2(),
                    p.getCity(), p.getPostalCode(),
                    p.getSurface(), p.getRooms(), p.getConstructionYear()
            );
        }

        // Customer — prénom uniquement
        DossierView.CustomerInfo customerInfo = null;
        if (intervention.getCustomer() != null) {
            customerInfo = new DossierView.CustomerInfo(intervention.getCustomer().getFirstName());
        }

        // Dossier number — derived from quote number or intervention id
        String dossierNumber = buildDossierNumber(intervention);

        DossierView.DossierInfo dossierInfo = new DossierView.DossierInfo(
                intervention.getId(), dossierNumber,
                intervention.getStatus().name(),
                intervention.getCreatedAt(), intervention.getUpdatedAt()
        );

        // Timeline
        List<DossierView.TimelineStep> timeline = buildTimeline(intervention);

        // Diagnostics
        List<Report> reports = reportRepository.findByInterventionId(intervention.getId());
        List<DossierView.DiagnosticItem> diagnostics = buildDiagnostics(intervention, reports);

        // Appointment
        DossierView.AppointmentInfo appointmentInfo = null;
        if (intervention.getScheduledAt() != null) {
            String diagFirstName = intervention.getDiagnostician() != null
                    ? intervention.getDiagnostician().getFirstName() : null;
            appointmentInfo = new DossierView.AppointmentInfo(
                    intervention.getScheduledAt(),
                    intervention.getDurationMinutes(),
                    intervention.getAddressLine1(),
                    intervention.getCity(),
                    diagFirstName
            );
        }

        // Quote
        DossierView.QuoteInfo quoteInfo = null;
        if (intervention.getQuoteId() != null) {
            Optional<Quote> quoteOpt = quoteRepository.findById(intervention.getQuoteId());
            if (quoteOpt.isPresent()) {
                Quote q = quoteOpt.get();
                quoteInfo = new DossierView.QuoteInfo(
                        q.getId(), q.getNumber(), q.getTotal(),
                        q.getStatus().name(), q.getSentAt(),
                        q.getPdfPath() != null
                );
            }
        }

        // Invoice
        DossierView.InvoiceInfo invoiceInfo = null;
        Optional<Invoice> invoiceOpt = invoiceRepository.findFirstByInterventionId(intervention.getId());
        if (invoiceOpt.isPresent()) {
            Invoice inv = invoiceOpt.get();
            invoiceInfo = new DossierView.InvoiceInfo(
                    inv.getId(), inv.getNumber(), inv.getTotal(),
                    inv.getStatus().name(), inv.getPaidAt(),
                    inv.getPdfPath() != null
            );
        }

        // Documents — reports disponibles
        List<DossierView.DocumentItem> documents = new ArrayList<>();
        if (quoteInfo != null && quoteInfo.downloadable()) {
            documents.add(new DossierView.DocumentItem(
                    quoteOpt(intervention).map(Quote::getId).orElse(null),
                    "QUOTE", "Devis " + quoteInfo.number(),
                    quoteOpt(intervention).map(Quote::getSentAt).orElse(intervention.getCreatedAt()),
                    true, null
            ));
        }
        if (invoiceInfo != null && invoiceInfo.downloadable()) {
            documents.add(new DossierView.DocumentItem(
                    invoiceOpt.get().getId(),
                    "INVOICE", "Facture " + invoiceInfo.number(),
                    invoiceOpt.get().getSentAt(),
                    true, null
            ));
        }
        for (Report r : reports) {
            boolean downloadable = r.getStatus() == ReportStatus.AVAILABLE
                    || r.getStatus() == ReportStatus.TRANSMITTED;
            if (downloadable) {
                String diagName = r.getDiagnosticType() != null ? r.getDiagnosticType().getName() : r.getTitle();
                documents.add(new DossierView.DocumentItem(
                        r.getId(), "REPORT", "Rapport — " + diagName,
                        r.getAvailableAt() != null ? r.getAvailableAt() : r.getCreatedAt(),
                        true, r.getFileSizeBytes()
                ));
            }
        }

        return new DossierView(dossierInfo, propertyInfo, customerInfo, timeline,
                diagnostics, appointmentInfo, quoteInfo, invoiceInfo, documents);
    }

    @Transactional(readOnly = true)
    public DocumentFile resolveDocument(UUID token, UUID docId) {
        DossierAccessToken dat = tokenRepository.findByToken(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Dossier introuvable"));
        if (!dat.isValid()) {
            throw new ResponseStatusException(HttpStatus.GONE, "Ce lien a expiré");
        }

        // Try report
        Optional<Report> reportOpt = reportRepository.findById(docId);
        if (reportOpt.isPresent()) {
            Report r = reportOpt.get();
            if (!dat.getInterventionId().equals(r.getInterventionId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Accès refusé");
            }
            String name = r.getDiagnosticType() != null
                    ? r.getDiagnosticType().getName().replaceAll("[^a-zA-Z0-9]", "-") + ".pdf"
                    : "rapport.pdf";
            return new DocumentFile(r.getFilePath(), name);
        }

        // Try quote
        Optional<Quote> quoteOpt2 = quoteRepository.findById(docId);
        if (quoteOpt2.isPresent()) {
            Quote q = quoteOpt2.get();
            Intervention intervention = interventionRepository.findById(dat.getInterventionId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Dossier introuvable"));
            if (!dat.getInterventionId().equals(intervention.getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Accès refusé");
            }
            return new DocumentFile(q.getPdfPath(), "devis-" + q.getNumber() + ".pdf");
        }

        // Try invoice
        Optional<Invoice> invoiceOpt2 = invoiceRepository.findById(docId);
        if (invoiceOpt2.isPresent()) {
            Invoice inv = invoiceOpt2.get();
            if (!dat.getInterventionId().equals(inv.getInterventionId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Accès refusé");
            }
            return new DocumentFile(inv.getPdfPath(), "facture-" + inv.getNumber() + ".pdf");
        }

        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Document introuvable");
    }

    private Optional<Quote> quoteOpt(Intervention intervention) {
        if (intervention.getQuoteId() == null) return Optional.empty();
        return quoteRepository.findById(intervention.getQuoteId());
    }

    private String buildDossierNumber(Intervention intervention) {
        if (intervention.getQuoteId() != null) {
            return quoteRepository.findById(intervention.getQuoteId())
                    .map(q -> q.getNumber().replace("DEV-", "QD-"))
                    .orElse("QD-" + intervention.getId().toString().substring(0, 8).toUpperCase());
        }
        return "QD-" + intervention.getId().toString().substring(0, 8).toUpperCase();
    }

    private List<DossierView.TimelineStep> buildTimeline(Intervention intervention) {
        InterventionStatus status = intervention.getStatus();
        int ordinal = status.ordinal();

        // TO_PLAN=0, PLANNED=1, CONFIRMED=2, IN_PROGRESS=3, DONE=4, REPORT_PENDING=5, COMPLETED=6, CANCELLED=7
        record StepDef(int step, String label, int activeFrom) {}
        List<StepDef> steps = List.of(
                new StepDef(1, "Demande reçue", 0),
                new StepDef(2, "Devis accepté", 1),
                new StepDef(3, "Rendez-vous planifié", 2),
                new StepDef(4, "Intervention", 3),
                new StepDef(5, "Analyse & rapports", 4),
                new StepDef(6, "Dossier finalisé", 6)
        );

        List<DossierView.TimelineStep> timeline = new ArrayList<>();
        for (StepDef s : steps) {
            String stepStatus;
            if (status == InterventionStatus.CANCELLED) {
                stepStatus = s.step() == 1 ? "DONE" : "CANCELLED";
            } else if (ordinal > s.activeFrom()) {
                stepStatus = "DONE";
            } else if (ordinal == s.activeFrom()) {
                stepStatus = "CURRENT";
            } else {
                stepStatus = "PENDING";
            }
            OffsetDateTime completedAt = stepStatus.equals("DONE") ? intervention.getUpdatedAt() : null;
            timeline.add(new DossierView.TimelineStep(s.step(), s.label(), stepStatus, completedAt));
        }
        return timeline;
    }

    private List<DossierView.DiagnosticItem> buildDiagnostics(Intervention intervention, List<Report> reports) {
        List<DossierView.DiagnosticItem> result = new ArrayList<>();
        for (InterventionDiagnostic id : intervention.getDiagnostics()) {
            String dtName = id.getDiagnosticType() != null ? id.getDiagnosticType().getName() : "Diagnostic";
            UUID dtId = id.getDiagnosticType() != null ? id.getDiagnosticType().getId() : null;
            Optional<Report> report = reports.stream()
                    .filter(r -> r.getDiagnosticType() != null && r.getDiagnosticType().getId().equals(dtId))
                    .filter(r -> r.getStatus() == ReportStatus.AVAILABLE || r.getStatus() == ReportStatus.TRANSMITTED)
                    .findFirst();
            result.add(new DossierView.DiagnosticItem(
                    id.getId(), dtName, id.getStatus(),
                    report.isPresent(), report.map(Report::getId).orElse(null)
            ));
        }
        return result;
    }
}
