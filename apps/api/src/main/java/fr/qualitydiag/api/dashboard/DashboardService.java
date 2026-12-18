package fr.qualitydiag.api.dashboard;

import fr.qualitydiag.api.appointment.AppointmentRepository;
import fr.qualitydiag.api.booking.BookingRepository;
import fr.qualitydiag.api.dashboard.dto.DashboardStatsDto;
import fr.qualitydiag.api.intervention.InterventionRepository;
import fr.qualitydiag.api.invoice.InvoiceRepository;
import fr.qualitydiag.api.lead.ProfessionalLeadRepository;
import fr.qualitydiag.api.prospect.ProspectRepository;
import fr.qualitydiag.api.quote.QuoteRepository;
import fr.qualitydiag.api.quote.QuoteStatus;
import fr.qualitydiag.api.report.ReportRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.OffsetDateTime;

@Service
public class DashboardService {

    private final ProspectRepository prospectRepository;
    private final QuoteRepository quoteRepository;
    private final AppointmentRepository appointmentRepository;
    private final InterventionRepository interventionRepository;
    private final ReportRepository reportRepository;
    private final InvoiceRepository invoiceRepository;
    private final BookingRepository bookingRepository;
    private final ProfessionalLeadRepository professionalLeadRepository;

    public DashboardService(ProspectRepository prospectRepository,
                            QuoteRepository quoteRepository,
                            AppointmentRepository appointmentRepository,
                            InterventionRepository interventionRepository,
                            ReportRepository reportRepository,
                            InvoiceRepository invoiceRepository,
                            BookingRepository bookingRepository,
                            ProfessionalLeadRepository professionalLeadRepository) {
        this.prospectRepository = prospectRepository;
        this.quoteRepository = quoteRepository;
        this.appointmentRepository = appointmentRepository;
        this.interventionRepository = interventionRepository;
        this.reportRepository = reportRepository;
        this.invoiceRepository = invoiceRepository;
        this.bookingRepository = bookingRepository;
        this.professionalLeadRepository = professionalLeadRepository;
    }

    public DashboardStatsDto getStats() {
        OffsetDateTime thirtyDaysAgo = OffsetDateTime.now().minusDays(30);
        OffsetDateTime now = OffsetDateTime.now();

        long newProspects = prospectRepository.countCreatedSince(thirtyDaysAgo);
        long pendingQuotes = quoteRepository.countByStatus(QuoteStatus.PENDING);
        long acceptedQuotes = quoteRepository.countByStatus(QuoteStatus.ACCEPTED);
        long upcomingAppointments = appointmentRepository.countUpcomingFrom(now);
        long completedInterventions = interventionRepository.countCompletedSince(thirtyDaysAgo);
        long pendingReports = reportRepository.countPending();
        long unpaidInvoices = invoiceRepository.countUnpaid();
        java.math.BigDecimal unpaidTotal = invoiceRepository.sumUnpaid();

        long confirmedBookings = bookingRepository.countByStatus("CONFIRMED");
        long todayBookings = bookingRepository.countBySlotDate(LocalDate.now());
        long pendingLeads = professionalLeadRepository.countByStatus("NEW");

        return new DashboardStatsDto(
                newProspects, pendingQuotes, acceptedQuotes, upcomingAppointments,
                completedInterventions, pendingReports, unpaidInvoices, unpaidTotal,
                confirmedBookings, todayBookings, pendingLeads
        );
    }
}
