-- Professional leads table (B2B inbound from /professionnels form)
-- V8 créait déjà "professional_leads" avec une colonne "source" (remplacée ici par "notes").
-- Le modèle courant lead.ProfessionalLead attend "notes" → on remplace la table.
DROP TABLE IF EXISTS professional_leads CASCADE;

CREATE TABLE professional_leads (
    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    contact_name    VARCHAR(120) NOT NULL,
    company_name    VARCHAR(120),
    email           VARCHAR(200) NOT NULL,
    phone           VARCHAR(30),
    message         TEXT,
    status          VARCHAR(30) NOT NULL DEFAULT 'NEW',  -- NEW|CONTACTED|QUALIFIED|LOST
    notes           TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_pro_leads_status ON professional_leads(status);

-- Audit log for sensitive admin operations
CREATE TABLE audit_logs (
    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID        REFERENCES users(id) ON DELETE SET NULL,
    action          VARCHAR(100) NOT NULL,
    entity_type     VARCHAR(80),
    entity_id       VARCHAR(100),
    old_value       JSONB,
    new_value       JSONB,
    ip_address      VARCHAR(45),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at DESC);

-- Booking notes (internal admin notes on a booking)
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS internal_notes TEXT;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS assigned_diagnostician_id UUID REFERENCES diagnosticians(id) ON DELETE SET NULL;
