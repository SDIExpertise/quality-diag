package fr.qualitydiag.api.lead;

import fr.qualitydiag.api.notification.email.EmailService;
import fr.qualitydiag.api.notification.email.EmailTemplates;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
public class LeadService {

    private static final Logger log = LoggerFactory.getLogger(LeadService.class);

    private final ProfessionalLeadRepository leadRepository;
    private final EmailService emailService;

    @Value("${app.admin.notification-email:contact@qualitydiag.fr}")
    private String adminNotificationEmail;

    public LeadService(ProfessionalLeadRepository leadRepository, EmailService emailService) {
        this.leadRepository = leadRepository;
        this.emailService = emailService;
    }

    @Transactional
    public ProfessionalLead createLead(String contactName, String companyName,
                                       String email, String phone, String message) {
        ProfessionalLead lead = new ProfessionalLead();
        lead.setContactName(contactName);
        lead.setCompanyName(companyName);
        lead.setEmail(email);
        lead.setPhone(phone);
        lead.setMessage(message);
        lead = leadRepository.save(lead);

        // Notify admin of new B2B lead (best-effort)
        try {
            String html = EmailTemplates.newLeadNotification(
                    lead.getContactName(),
                    lead.getCompanyName(),
                    lead.getEmail(),
                    lead.getPhone(),
                    lead.getMessage());
            emailService.send(adminNotificationEmail,
                    "Nouveau lead professionnel — " + lead.getContactName(),
                    "NEW_PRO_LEAD",
                    Map.of(),
                    html);
        } catch (Exception e) {
            log.error("Failed to send lead notification email for {}: {}", contactName, e.getMessage());
        }

        return lead;
    }
}
