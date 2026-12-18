package fr.qualitydiag.api.notification.email;

import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;
import java.util.Map;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final EmailLogRepository emailLogRepository;

    @Value("${spring.mail.from:noreply@qualitydiag.fr}")
    private String fromAddress;

    public EmailService(JavaMailSender mailSender, EmailLogRepository emailLogRepository) {
        this.mailSender = mailSender;
        this.emailLogRepository = emailLogRepository;
    }

    public void send(String to, String subject, String templateKey,
                     Map<String, Object> ctx, String htmlBody) {
        EmailLog emailLog = new EmailLog();
        emailLog.setRecipientEmail(to);
        emailLog.setSubject(subject);
        emailLog.setTemplateKey(templateKey);
        emailLog.setContextJson(ctx);
        emailLog.setStatus("PENDING");
        emailLogRepository.save(emailLog);

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromAddress);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            mailSender.send(message);
            emailLog.setStatus("SENT");
            emailLog.setSentAt(OffsetDateTime.now());
            log.debug("Email sent: templateKey={} to={}", templateKey, to);
        } catch (Exception e) {
            emailLog.setStatus("FAILED");
            emailLog.setErrorMessage(e.getMessage());
            log.error("Email failed: templateKey={} to={} error={}", templateKey, to, e.getMessage());
        } finally {
            emailLogRepository.save(emailLog);
        }
    }
}
