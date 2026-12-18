CREATE TABLE email_logs (
    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_email VARCHAR(200) NOT NULL,
    subject         VARCHAR(300) NOT NULL,
    template_key    VARCHAR(80)  NOT NULL,
    context_json    JSONB,
    status          VARCHAR(20)  NOT NULL DEFAULT 'PENDING',  -- PENDING|SENT|FAILED
    error_message   TEXT,
    sent_at         TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_email_logs_status ON email_logs(status);
CREATE INDEX idx_email_logs_recipient ON email_logs(recipient_email);
CREATE INDEX idx_email_logs_template ON email_logs(template_key);
