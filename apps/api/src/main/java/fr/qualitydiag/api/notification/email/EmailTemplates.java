package fr.qualitydiag.api.notification.email;

import java.util.List;

/**
 * Static HTML email templates for Quality'Diag transactional emails.
 * All styles are inline for maximum email client compatibility.
 */
public final class EmailTemplates {

    private static final String COLOR_HEADER  = "#10243A";
    private static final String COLOR_ACCENT  = "#C23B22";
    private static final String COLOR_TEXT    = "#333333";
    private static final String COLOR_LIGHT   = "#f5f5f5";
    private static final String FONT_STACK    = "Arial, Helvetica, sans-serif";

    private EmailTemplates() {}

    // ── Public templates ────────────────────────────────────────────────────────

    public static String bookingConfirmation(String firstName, String reference,
            String slotDate, String slotStart, String slotEnd,
            List<String> diagnostics, String totalFormatted) {

        String diagList = buildDiagList(diagnostics);
        String body = """
                <p style="margin:0 0 16px 0;font-size:16px;color:%s;">Bonjour <strong>%s</strong>,</p>
                <p style="margin:0 0 16px 0;color:%s;">
                    Votre réservation a bien été enregistrée. Voici le récapitulatif de votre intervention.
                </p>
                <table style="width:100%%;border-collapse:collapse;margin:0 0 24px 0;">
                    <tr>
                        <td style="padding:10px 12px;background:%s;border-radius:4px 4px 0 0;">
                            <span style="font-size:12px;color:#999;text-transform:uppercase;letter-spacing:1px;">
                                Référence de réservation
                            </span>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:12px;background:#fff;border:1px solid #e0e0e0;border-radius:0 0 4px 4px;">
                            <strong style="font-size:20px;color:%s;">%s</strong>
                        </td>
                    </tr>
                </table>
                <table style="width:100%%;border-collapse:collapse;margin:0 0 24px 0;background:#fff;border:1px solid #e0e0e0;border-radius:4px;">
                    <tr>
                        <td style="padding:12px 16px;border-bottom:1px solid #f0f0f0;">
                            <span style="color:#666;font-size:13px;">Date</span><br>
                            <strong style="color:%s;">%s</strong>
                        </td>
                        <td style="padding:12px 16px;border-bottom:1px solid #f0f0f0;">
                            <span style="color:#666;font-size:13px;">Horaire</span><br>
                            <strong style="color:%s;">%s – %s</strong>
                        </td>
                    </tr>
                    <tr>
                        <td colspan="2" style="padding:12px 16px;border-bottom:1px solid #f0f0f0;">
                            <span style="color:#666;font-size:13px;">Diagnostics</span><br>
                            %s
                        </td>
                    </tr>
                    <tr>
                        <td colspan="2" style="padding:12px 16px;">
                            <span style="color:#666;font-size:13px;">Montant total TTC</span><br>
                            <strong style="font-size:18px;color:%s;">%s</strong>
                        </td>
                    </tr>
                </table>
                <p style="margin:0 0 8px 0;color:%s;font-size:14px;">
                    Notre équipe vous contactera pour confirmer les détails pratiques de l'intervention.
                    En cas de question, n'hésitez pas à nous contacter.
                </p>
                """.formatted(
                COLOR_TEXT, firstName,
                COLOR_TEXT,
                COLOR_LIGHT,
                COLOR_ACCENT, reference,
                COLOR_TEXT, slotDate,
                COLOR_TEXT, slotStart, slotEnd,
                diagList,
                COLOR_ACCENT, totalFormatted,
                COLOR_TEXT);

        return wrap("Confirmation de votre réservation " + reference, body);
    }

    public static String bookingReminder(String firstName, String reference,
            String slotDate, String slotStart, String slotEnd) {

        String body = """
                <p style="margin:0 0 16px 0;font-size:16px;color:%s;">Bonjour <strong>%s</strong>,</p>
                <p style="margin:0 0 16px 0;color:%s;">
                    Nous vous rappelons que votre intervention diagnostique est prévue <strong>demain</strong>.
                </p>
                <table style="width:100%%;border-collapse:collapse;margin:0 0 24px 0;background:#fff;border:1px solid #e0e0e0;border-radius:4px;">
                    <tr>
                        <td style="padding:12px 16px;border-bottom:1px solid #f0f0f0;">
                            <span style="color:#666;font-size:13px;">Référence</span><br>
                            <strong style="color:%s;">%s</strong>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:12px 16px;border-bottom:1px solid #f0f0f0;">
                            <span style="color:#666;font-size:13px;">Date</span><br>
                            <strong style="color:%s;">%s</strong>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:12px 16px;">
                            <span style="color:#666;font-size:13px;">Horaire</span><br>
                            <strong style="color:%s;">%s – %s</strong>
                        </td>
                    </tr>
                </table>
                <p style="margin:0 0 8px 0;color:%s;font-size:14px;">
                    Pensez à être présent(e) ou à laisser accès au bien pour notre diagnostiqueur.
                    Pour toute modification, contactez-nous dès que possible.
                </p>
                """.formatted(
                COLOR_TEXT, firstName,
                COLOR_TEXT,
                COLOR_ACCENT, reference,
                COLOR_TEXT, slotDate,
                COLOR_TEXT, slotStart, slotEnd,
                COLOR_TEXT);

        return wrap("Rappel — votre intervention demain " + reference, body);
    }

    public static String bookingCancellation(String firstName, String reference,
            String reason) {

        String body = """
                <p style="margin:0 0 16px 0;font-size:16px;color:%s;">Bonjour <strong>%s</strong>,</p>
                <p style="margin:0 0 16px 0;color:%s;">
                    Nous vous informons que votre réservation a été annulée.
                </p>
                <table style="width:100%%;border-collapse:collapse;margin:0 0 24px 0;background:#fff;border:1px solid #e0e0e0;border-radius:4px;">
                    <tr>
                        <td style="padding:12px 16px;border-bottom:1px solid #f0f0f0;">
                            <span style="color:#666;font-size:13px;">Référence annulée</span><br>
                            <strong style="color:%s;">%s</strong>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:12px 16px;">
                            <span style="color:#666;font-size:13px;">Motif</span><br>
                            <span style="color:%s;">%s</span>
                        </td>
                    </tr>
                </table>
                <p style="margin:0 0 8px 0;color:%s;font-size:14px;">
                    Si vous souhaitez reprogrammer votre intervention, vous pouvez effectuer une nouvelle réservation
                    depuis notre site ou nous contacter directement.
                </p>
                """.formatted(
                COLOR_TEXT, firstName,
                COLOR_TEXT,
                COLOR_ACCENT, reference,
                COLOR_TEXT, reason != null ? escapeHtml(reason) : "Non précisé",
                COLOR_TEXT);

        return wrap("Annulation de votre réservation " + reference, body);
    }

    public static String newLeadNotification(String contactName, String company,
            String email, String phone, String message) {

        String body = """
                <p style="margin:0 0 16px 0;font-size:16px;color:%s;">
                    Un nouveau lead professionnel a été soumis via le formulaire de contact B2B.
                </p>
                <table style="width:100%%;border-collapse:collapse;margin:0 0 24px 0;background:#fff;border:1px solid #e0e0e0;border-radius:4px;">
                    <tr>
                        <td style="padding:10px 16px;border-bottom:1px solid #f0f0f0;width:140px;">
                            <span style="color:#666;font-size:13px;">Contact</span>
                        </td>
                        <td style="padding:10px 16px;border-bottom:1px solid #f0f0f0;">
                            <strong style="color:%s;">%s</strong>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:10px 16px;border-bottom:1px solid #f0f0f0;">
                            <span style="color:#666;font-size:13px;">Entreprise</span>
                        </td>
                        <td style="padding:10px 16px;border-bottom:1px solid #f0f0f0;">
                            <span style="color:%s;">%s</span>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:10px 16px;border-bottom:1px solid #f0f0f0;">
                            <span style="color:#666;font-size:13px;">Email</span>
                        </td>
                        <td style="padding:10px 16px;border-bottom:1px solid #f0f0f0;">
                            <a href="mailto:%s" style="color:%s;">%s</a>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:10px 16px;border-bottom:1px solid #f0f0f0;">
                            <span style="color:#666;font-size:13px;">Téléphone</span>
                        </td>
                        <td style="padding:10px 16px;border-bottom:1px solid #f0f0f0;">
                            <span style="color:%s;">%s</span>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:10px 16px;vertical-align:top;">
                            <span style="color:#666;font-size:13px;">Message</span>
                        </td>
                        <td style="padding:10px 16px;">
                            <span style="color:%s;white-space:pre-wrap;">%s</span>
                        </td>
                    </tr>
                </table>
                """.formatted(
                COLOR_TEXT,
                COLOR_TEXT, escapeHtml(contactName != null ? contactName : ""),
                COLOR_TEXT, escapeHtml(company != null ? company : "—"),
                escapeHtml(email != null ? email : ""), COLOR_ACCENT, escapeHtml(email != null ? email : ""),
                COLOR_TEXT, escapeHtml(phone != null ? phone : "—"),
                COLOR_TEXT, escapeHtml(message != null ? message : ""));

        return wrap("Nouveau lead professionnel — " + contactName, body);
    }

    public static String newBookingAdminNotification(String reference,
            String customerName, String slotDate, String slotStart,
            List<String> diagnostics) {

        String diagList = buildDiagList(diagnostics);
        String body = """
                <p style="margin:0 0 16px 0;font-size:16px;color:%s;">
                    Une nouvelle réservation vient d'être confirmée sur le site.
                </p>
                <table style="width:100%%;border-collapse:collapse;margin:0 0 24px 0;background:#fff;border:1px solid #e0e0e0;border-radius:4px;">
                    <tr>
                        <td style="padding:10px 16px;border-bottom:1px solid #f0f0f0;width:140px;">
                            <span style="color:#666;font-size:13px;">Référence</span>
                        </td>
                        <td style="padding:10px 16px;border-bottom:1px solid #f0f0f0;">
                            <strong style="color:%s;">%s</strong>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:10px 16px;border-bottom:1px solid #f0f0f0;">
                            <span style="color:#666;font-size:13px;">Client</span>
                        </td>
                        <td style="padding:10px 16px;border-bottom:1px solid #f0f0f0;">
                            <span style="color:%s;">%s</span>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:10px 16px;border-bottom:1px solid #f0f0f0;">
                            <span style="color:#666;font-size:13px;">Date</span>
                        </td>
                        <td style="padding:10px 16px;border-bottom:1px solid #f0f0f0;">
                            <span style="color:%s;">%s à %s</span>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:10px 16px;vertical-align:top;">
                            <span style="color:#666;font-size:13px;">Diagnostics</span>
                        </td>
                        <td style="padding:10px 16px;">
                            %s
                        </td>
                    </tr>
                </table>
                """.formatted(
                COLOR_TEXT,
                COLOR_ACCENT, escapeHtml(reference),
                COLOR_TEXT, escapeHtml(customerName != null ? customerName : ""),
                COLOR_TEXT, escapeHtml(slotDate), escapeHtml(slotStart),
                diagList);

        return wrap("Nouvelle réservation " + reference, body);
    }

    // ── Private helpers ─────────────────────────────────────────────────────────

    private static String wrap(String title, String bodyContent) {
        return """
                <!DOCTYPE html>
                <html lang="fr">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>%s</title>
                </head>
                <body style="margin:0;padding:0;background-color:#f4f4f4;font-family:%s;">
                    <table width="100%%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f4;padding:30px 0;">
                        <tr>
                            <td align="center">
                                <table width="600" cellpadding="0" cellspacing="0"
                                       style="max-width:600px;width:100%%;">
                                    <!-- Header -->
                                    <tr>
                                        <td style="background-color:%s;padding:28px 32px;border-radius:6px 6px 0 0;">
                                            <span style="font-size:22px;font-weight:bold;color:#ffffff;
                                                         letter-spacing:0.5px;">Quality'Diag</span>
                                        </td>
                                    </tr>
                                    <!-- Body -->
                                    <tr>
                                        <td style="background-color:#ffffff;padding:32px;
                                                   border-left:1px solid #e0e0e0;
                                                   border-right:1px solid #e0e0e0;">
                                            %s
                                        </td>
                                    </tr>
                                    <!-- Footer -->
                                    <tr>
                                        <td style="background-color:#f9f9f9;padding:20px 32px;
                                                   border:1px solid #e0e0e0;border-top:none;
                                                   border-radius:0 0 6px 6px;">
                                            <p style="margin:0 0 6px 0;font-size:12px;color:#999;">
                                                <strong style="color:#666;">Quality'Diag</strong>
                                                — 77 Seine-et-Marne
                                            </p>
                                            <p style="margin:0;font-size:11px;color:#bbb;">
                                                Cet e-mail est transactionnel et fait suite à une action
                                                réalisée sur qualitydiag.fr.
                                            </p>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>
                    </table>
                </body>
                </html>
                """.formatted(
                escapeHtml(title),
                FONT_STACK,
                COLOR_HEADER,
                bodyContent);
    }

    private static String buildDiagList(List<String> diagnostics) {
        if (diagnostics == null || diagnostics.isEmpty()) {
            return "<span style=\"color:#999;\">—</span>";
        }
        StringBuilder sb = new StringBuilder();
        for (String d : diagnostics) {
            sb.append("<span style=\"display:inline-block;background:#f0f4f8;color:#10243A;"
                    + "padding:3px 8px;border-radius:3px;font-size:13px;margin:2px 4px 2px 0;\">")
              .append(escapeHtml(d))
              .append("</span>");
        }
        return sb.toString();
    }

    private static String escapeHtml(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }
}
