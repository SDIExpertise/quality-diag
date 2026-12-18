package fr.qualitydiag.api.dashboard.dto;

import java.math.BigDecimal;

public record DashboardStatsDto(
        long newProspectsCount,
        long pendingQuotesCount,
        long acceptedQuotesCount,
        long upcomingAppointmentsCount,
        long completedInterventionsCount,
        long pendingReportsCount,
        long unpaidInvoicesCount,
        BigDecimal unpaidInvoicesTotal,
        long confirmedBookingsCount,
        long todayBookingsCount,
        long pendingLeadsCount
) {}
