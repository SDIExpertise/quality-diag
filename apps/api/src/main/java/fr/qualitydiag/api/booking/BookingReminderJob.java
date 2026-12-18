package fr.qualitydiag.api.booking;

import fr.qualitydiag.api.notification.email.EmailService;
import fr.qualitydiag.api.notification.email.EmailTemplates;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Component
public class BookingReminderJob {

    private static final Logger log = LoggerFactory.getLogger(BookingReminderJob.class);

    private final BookingRepository bookingRepository;
    private final EmailService emailService;

    public BookingReminderJob(BookingRepository bookingRepository, EmailService emailService) {
        this.bookingRepository = bookingRepository;
        this.emailService = emailService;
    }

    @Scheduled(cron = "0 0 8 * * *")  // 8am every day
    @Transactional
    public void sendReminders() {
        LocalDate tomorrow = LocalDate.now().plusDays(1);
        List<Booking> tomorrowBookings = bookingRepository
                .findBySlotDateAndStatus(tomorrow, "CONFIRMED");

        log.info("BookingReminderJob: found {} confirmed bookings for {}", tomorrowBookings.size(), tomorrow);

        for (Booking b : tomorrowBookings) {
            String email = (String) b.getSnapshotCustomer().getOrDefault("email", "");
            String firstName = (String) b.getSnapshotCustomer().getOrDefault("firstName", "");
            if (email == null || email.isBlank()) {
                log.warn("BookingReminderJob: no email for booking {}", b.getReference());
                continue;
            }
            try {
                String html = EmailTemplates.bookingReminder(
                        firstName, b.getReference(),
                        b.getSlotDate().toString(),
                        b.getSlotStart().toString(),
                        b.getSlotEnd().toString());
                emailService.send(email,
                        "Rappel — votre intervention demain " + b.getReference(),
                        "BOOKING_REMINDER",
                        Map.of("reference", b.getReference()),
                        html);
            } catch (Exception e) {
                log.error("BookingReminderJob: failed to send reminder for {}: {}",
                        b.getReference(), e.getMessage());
            }
        }
    }
}
