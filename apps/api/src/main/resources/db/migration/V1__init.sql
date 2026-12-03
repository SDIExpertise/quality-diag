-- =============================================================================
-- Quality'Diag — Schéma initial complet
-- Migration : V1__init.sql
-- PostgreSQL 16
-- =============================================================================

-- ---------------------------------------------------------------------------
-- EXTENSIONS
-- ---------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- ---------------------------------------------------------------------------
-- TRIGGER FUNCTION : set_updated_at
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
    RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- AUTH & USERS
-- =============================================================================

-- ---------------------------------------------------------------------------
-- roles
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS roles (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- users
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR(255) UNIQUE NOT NULL,
    password_hash   TEXT        NOT NULL,
    first_name      VARCHAR(100),
    last_name       VARCHAR(100),
    phone           VARCHAR(30),
    avatar_url      VARCHAR(500),
    role_id         UUID        REFERENCES roles(id) ON DELETE SET NULL,
    is_active       BOOLEAN     NOT NULL DEFAULT TRUE,
    last_login_at   TIMESTAMPTZ,
    deleted_at      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email     ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role_id   ON users(role_id);
CREATE INDEX IF NOT EXISTS idx_users_deleted_at ON users(deleted_at);

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------------
-- refresh_tokens
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash  TEXT        NOT NULL,
    expires_at  TIMESTAMPTZ NOT NULL,
    revoked_at  TIMESTAMPTZ,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id    ON refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token_hash ON refresh_tokens(token_hash);

-- ---------------------------------------------------------------------------
-- audit_log
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_log (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID        REFERENCES users(id) ON DELETE SET NULL,
    action      VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100),
    entity_id   UUID,
    ip_address  VARCHAR(45),
    user_agent  TEXT,
    payload     JSONB,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_log_user_id     ON audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_entity      ON audit_log(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_created_at  ON audit_log(created_at);

-- ---------------------------------------------------------------------------
-- password_reset_tokens
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash  TEXT        NOT NULL,
    expires_at  TIMESTAMPTZ NOT NULL,
    used_at     TIMESTAMPTZ,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_id    ON password_reset_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_token_hash ON password_reset_tokens(token_hash);

-- =============================================================================
-- CRM — PROSPECTS
-- =============================================================================

CREATE TYPE prospect_source AS ENUM (
    'WEBSITE_FORM', 'PHONE', 'EMAIL', 'REFERRAL', 'AGENCY', 'OTHER'
);

CREATE TYPE prospect_status AS ENUM (
    'NEW', 'TO_CONTACT', 'CONTACTED', 'QUOTE_SENT', 'FOLLOW_UP', 'CONVERTED', 'LOST'
);

-- ---------------------------------------------------------------------------
-- prospects
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS prospects (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name      VARCHAR(100),
    last_name       VARCHAR(100),
    email           VARCHAR(255),
    phone           VARCHAR(30),
    company         VARCHAR(255),
    source          prospect_source NOT NULL DEFAULT 'WEBSITE_FORM',
    status          prospect_status NOT NULL DEFAULT 'NEW',
    assigned_to     UUID            REFERENCES users(id) ON DELETE SET NULL,
    notes           TEXT,
    raw_form_data   JSONB,
    deleted_at      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_prospects_email       ON prospects(email);
CREATE INDEX IF NOT EXISTS idx_prospects_status      ON prospects(status);
CREATE INDEX IF NOT EXISTS idx_prospects_assigned_to ON prospects(assigned_to);
CREATE INDEX IF NOT EXISTS idx_prospects_deleted_at  ON prospects(deleted_at);

CREATE TRIGGER trg_prospects_updated_at
    BEFORE UPDATE ON prospects
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------------
-- prospect_events
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS prospect_events (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    prospect_id UUID        NOT NULL REFERENCES prospects(id) ON DELETE CASCADE,
    user_id     UUID        REFERENCES users(id) ON DELETE SET NULL,
    event_type  VARCHAR(50) NOT NULL,
    description TEXT,
    metadata    JSONB,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_prospect_events_prospect_id ON prospect_events(prospect_id);
CREATE INDEX IF NOT EXISTS idx_prospect_events_user_id     ON prospect_events(user_id);

-- =============================================================================
-- CLIENTS
-- =============================================================================

CREATE TYPE customer_type AS ENUM (
    'INDIVIDUAL', 'AGENCY', 'NOTARY', 'BUILDER', 'SYNDIC', 'OTHER_PRO'
);

-- ---------------------------------------------------------------------------
-- customers
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customers (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    type            customer_type   NOT NULL DEFAULT 'INDIVIDUAL',
    first_name      VARCHAR(100),
    last_name       VARCHAR(100),
    company         VARCHAR(255),
    siret           VARCHAR(20),
    email           VARCHAR(255) UNIQUE,
    phone           VARCHAR(30),
    address_line1   VARCHAR(255),
    address_line2   VARCHAR(255),
    city            VARCHAR(100),
    postal_code     VARCHAR(10),
    country         CHAR(2)         NOT NULL DEFAULT 'FR',
    prospect_id     UUID            REFERENCES prospects(id) ON DELETE SET NULL,
    notes           TEXT,
    deleted_at      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customers_email       ON customers(email);
CREATE INDEX IF NOT EXISTS idx_customers_prospect_id ON customers(prospect_id);
CREATE INDEX IF NOT EXISTS idx_customers_deleted_at  ON customers(deleted_at);

CREATE TRIGGER trg_customers_updated_at
    BEFORE UPDATE ON customers
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =============================================================================
-- BIENS IMMOBILIERS
-- =============================================================================

CREATE TYPE property_type AS ENUM (
    'APARTMENT', 'HOUSE', 'BUILDING', 'COMMERCIAL', 'PROFESSIONAL', 'COPROPRIETE', 'OTHER'
);

CREATE TYPE heating_type AS ENUM (
    'ELECTRIC', 'GAS_INDIVIDUAL', 'GAS_COLLECTIVE', 'OIL', 'HEAT_PUMP', 'WOOD', 'OTHER'
);

-- ---------------------------------------------------------------------------
-- properties
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS properties (
    id                UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id       UUID            REFERENCES customers(id) ON DELETE SET NULL,
    type              property_type   NOT NULL,
    address_line1     VARCHAR(255)    NOT NULL,
    address_line2     VARCHAR(255),
    city              VARCHAR(100)    NOT NULL,
    postal_code       VARCHAR(10)     NOT NULL,
    country           CHAR(2)         NOT NULL DEFAULT 'FR',
    surface           NUMERIC(8,2),
    rooms             INTEGER,
    construction_year INTEGER,
    heating_type      heating_type,
    has_cellar        BOOLEAN         NOT NULL DEFAULT FALSE,
    has_parking       BOOLEAN         NOT NULL DEFAULT FALSE,
    floor             INTEGER,
    total_floors      INTEGER,
    is_copropriete    BOOLEAN         NOT NULL DEFAULT FALSE,
    lot_number        VARCHAR(50),
    notes             TEXT,
    deleted_at        TIMESTAMPTZ,
    created_at        TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_properties_customer_id  ON properties(customer_id);
CREATE INDEX IF NOT EXISTS idx_properties_city         ON properties(city);
CREATE INDEX IF NOT EXISTS idx_properties_postal_code  ON properties(postal_code);
CREATE INDEX IF NOT EXISTS idx_properties_deleted_at   ON properties(deleted_at);

CREATE TRIGGER trg_properties_updated_at
    BEFORE UPDATE ON properties
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =============================================================================
-- CATALOGUE DIAGNOSTICS
-- =============================================================================

CREATE TYPE diagnostic_category AS ENUM (
    'SALE', 'RENTAL', 'WORKS', 'ENERGY', 'TECHNICAL'
);

-- ---------------------------------------------------------------------------
-- diagnostic_types
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS diagnostic_types (
    id               UUID                PRIMARY KEY DEFAULT gen_random_uuid(),
    slug             VARCHAR(100)        UNIQUE NOT NULL,
    name             VARCHAR(255)        NOT NULL,
    category         diagnostic_category NOT NULL,
    description      TEXT,
    legal_basis      TEXT,
    duration_minutes INTEGER,
    is_active        BOOLEAN             NOT NULL DEFAULT TRUE,
    sort_order       INTEGER             NOT NULL DEFAULT 0,
    created_at       TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ         NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_diagnostic_types_slug     ON diagnostic_types(slug);
CREATE INDEX IF NOT EXISTS idx_diagnostic_types_category ON diagnostic_types(category);

CREATE TRIGGER trg_diagnostic_types_updated_at
    BEFORE UPDATE ON diagnostic_types
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------------
-- diagnostic_pricing
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS diagnostic_pricing (
    id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    diagnostic_type_id   UUID        NOT NULL REFERENCES diagnostic_types(id) ON DELETE CASCADE,
    min_surface          NUMERIC(8,2),
    max_surface          NUMERIC(8,2),
    base_price           NUMERIC(10,2) NOT NULL,
    vat_rate             NUMERIC(5,2)  NOT NULL DEFAULT 20.00,
    is_active            BOOLEAN       NOT NULL DEFAULT TRUE,
    valid_from           DATE,
    valid_until          DATE,
    created_at           TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_diagnostic_pricing_type_id ON diagnostic_pricing(diagnostic_type_id);

CREATE TRIGGER trg_diagnostic_pricing_updated_at
    BEFORE UPDATE ON diagnostic_pricing
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =============================================================================
-- DEVIS
-- =============================================================================

CREATE TYPE quote_status AS ENUM (
    'DRAFT', 'PENDING', 'SENT', 'ACCEPTED', 'REFUSED', 'EXPIRED', 'CONVERTED'
);

-- ---------------------------------------------------------------------------
-- quotes
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS quotes (
    id               UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    number           VARCHAR(50)  UNIQUE NOT NULL,
    customer_id      UUID         NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    property_id      UUID         REFERENCES properties(id) ON DELETE SET NULL,
    status           quote_status NOT NULL DEFAULT 'DRAFT',
    subtotal         NUMERIC(10,2) NOT NULL DEFAULT 0,
    discount_percent NUMERIC(5,2)  NOT NULL DEFAULT 0,
    discount_amount  NUMERIC(10,2) NOT NULL DEFAULT 0,
    vat_amount       NUMERIC(10,2) NOT NULL DEFAULT 0,
    total            NUMERIC(10,2) NOT NULL DEFAULT 0,
    notes            TEXT,
    internal_notes   TEXT,
    valid_until      DATE,
    sent_at          TIMESTAMPTZ,
    accepted_at      TIMESTAMPTZ,
    refused_at       TIMESTAMPTZ,
    converted_at     TIMESTAMPTZ,
    pdf_path         VARCHAR(500),
    version          INTEGER       NOT NULL DEFAULT 1,
    deleted_at       TIMESTAMPTZ,
    created_at       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quotes_customer_id  ON quotes(customer_id);
CREATE INDEX IF NOT EXISTS idx_quotes_property_id  ON quotes(property_id);
CREATE INDEX IF NOT EXISTS idx_quotes_status       ON quotes(status);
CREATE INDEX IF NOT EXISTS idx_quotes_number       ON quotes(number);
CREATE INDEX IF NOT EXISTS idx_quotes_deleted_at   ON quotes(deleted_at);

CREATE TRIGGER trg_quotes_updated_at
    BEFORE UPDATE ON quotes
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------------
-- quote_lines
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS quote_lines (
    id                 UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    quote_id           UUID        NOT NULL REFERENCES quotes(id) ON DELETE CASCADE,
    diagnostic_type_id UUID        REFERENCES diagnostic_types(id) ON DELETE SET NULL,
    description        TEXT        NOT NULL,
    quantity           INTEGER     NOT NULL DEFAULT 1,
    unit_price         NUMERIC(10,2) NOT NULL,
    vat_rate           NUMERIC(5,2)  NOT NULL DEFAULT 20.00,
    total              NUMERIC(10,2) NOT NULL,
    sort_order         INTEGER       NOT NULL DEFAULT 0,
    created_at         TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quote_lines_quote_id           ON quote_lines(quote_id);
CREATE INDEX IF NOT EXISTS idx_quote_lines_diagnostic_type_id ON quote_lines(diagnostic_type_id);

-- =============================================================================
-- RENDEZ-VOUS
-- =============================================================================

CREATE TYPE appointment_status AS ENUM (
    'PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW'
);

-- ---------------------------------------------------------------------------
-- appointments
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS appointments (
    id                   UUID               PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id          UUID               NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    property_id          UUID               REFERENCES properties(id) ON DELETE SET NULL,
    diagnostician_id     UUID               REFERENCES users(id) ON DELETE SET NULL,
    status               appointment_status NOT NULL DEFAULT 'PENDING',
    scheduled_at         TIMESTAMPTZ        NOT NULL,
    duration_minutes     INTEGER            NOT NULL DEFAULT 60,
    address_line1        VARCHAR(255),
    address_line2        VARCHAR(255),
    city                 VARCHAR(100),
    postal_code          VARCHAR(10),
    instructions         TEXT,
    confirmation_sent_at TIMESTAMPTZ,
    reminder_sent_at     TIMESTAMPTZ,
    cancelled_at         TIMESTAMPTZ,
    cancellation_reason  TEXT,
    deleted_at           TIMESTAMPTZ,
    created_at           TIMESTAMPTZ        NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMPTZ        NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_appointments_customer_id      ON appointments(customer_id);
CREATE INDEX IF NOT EXISTS idx_appointments_property_id      ON appointments(property_id);
CREATE INDEX IF NOT EXISTS idx_appointments_diagnostician_id ON appointments(diagnostician_id);
CREATE INDEX IF NOT EXISTS idx_appointments_scheduled_at     ON appointments(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_appointments_status           ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_appointments_deleted_at       ON appointments(deleted_at);

CREATE TRIGGER trg_appointments_updated_at
    BEFORE UPDATE ON appointments
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------------
-- appointment_diagnostics
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS appointment_diagnostics (
    id                 UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    appointment_id     UUID        NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    diagnostic_type_id UUID        NOT NULL REFERENCES diagnostic_types(id) ON DELETE RESTRICT,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_appointment_diagnostics_appointment_id     ON appointment_diagnostics(appointment_id);
CREATE INDEX IF NOT EXISTS idx_appointment_diagnostics_diagnostic_type_id ON appointment_diagnostics(diagnostic_type_id);

-- =============================================================================
-- INTERVENTIONS
-- =============================================================================

CREATE TYPE intervention_status AS ENUM (
    'TO_PLAN', 'PLANNED', 'CONFIRMED', 'IN_PROGRESS', 'DONE',
    'REPORT_PENDING', 'COMPLETED', 'CANCELLED'
);

-- ---------------------------------------------------------------------------
-- interventions
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS interventions (
    id               UUID                PRIMARY KEY DEFAULT gen_random_uuid(),
    quote_id         UUID                REFERENCES quotes(id) ON DELETE SET NULL,
    appointment_id   UUID                REFERENCES appointments(id) ON DELETE SET NULL,
    customer_id      UUID                NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    property_id      UUID                REFERENCES properties(id) ON DELETE SET NULL,
    diagnostician_id UUID                REFERENCES users(id) ON DELETE SET NULL,
    status           intervention_status NOT NULL DEFAULT 'TO_PLAN',
    scheduled_at     TIMESTAMPTZ,
    duration_minutes INTEGER,
    address_line1    VARCHAR(255),
    address_line2    VARCHAR(255),
    city             VARCHAR(100),
    postal_code      VARCHAR(10),
    internal_notes   TEXT,
    deleted_at       TIMESTAMPTZ,
    created_at       TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ         NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_interventions_quote_id         ON interventions(quote_id);
CREATE INDEX IF NOT EXISTS idx_interventions_appointment_id   ON interventions(appointment_id);
CREATE INDEX IF NOT EXISTS idx_interventions_customer_id      ON interventions(customer_id);
CREATE INDEX IF NOT EXISTS idx_interventions_property_id      ON interventions(property_id);
CREATE INDEX IF NOT EXISTS idx_interventions_diagnostician_id ON interventions(diagnostician_id);
CREATE INDEX IF NOT EXISTS idx_interventions_status           ON interventions(status);
CREATE INDEX IF NOT EXISTS idx_interventions_scheduled_at     ON interventions(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_interventions_deleted_at       ON interventions(deleted_at);

CREATE TRIGGER trg_interventions_updated_at
    BEFORE UPDATE ON interventions
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------------
-- intervention_diagnostics
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS intervention_diagnostics (
    id                 UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    intervention_id    UUID        NOT NULL REFERENCES interventions(id) ON DELETE CASCADE,
    diagnostic_type_id UUID        NOT NULL REFERENCES diagnostic_types(id) ON DELETE RESTRICT,
    status             VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    completed_at       TIMESTAMPTZ,
    notes              TEXT,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_intervention_diagnostics_intervention_id    ON intervention_diagnostics(intervention_id);
CREATE INDEX IF NOT EXISTS idx_intervention_diagnostics_diagnostic_type_id ON intervention_diagnostics(diagnostic_type_id);

-- =============================================================================
-- RAPPORTS
-- =============================================================================

CREATE TYPE report_status AS ENUM (
    'PENDING', 'UPLOADED', 'AVAILABLE', 'TRANSMITTED', 'EXPIRED'
);

-- ---------------------------------------------------------------------------
-- reports
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reports (
    id                 UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    intervention_id    UUID          REFERENCES interventions(id) ON DELETE SET NULL,
    customer_id        UUID          NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    property_id        UUID          REFERENCES properties(id) ON DELETE SET NULL,
    diagnostic_type_id UUID          REFERENCES diagnostic_types(id) ON DELETE SET NULL,
    status             report_status NOT NULL DEFAULT 'PENDING',
    title              VARCHAR(255)  NOT NULL,
    file_path          VARCHAR(500),
    file_size_bytes    BIGINT,
    mime_type          VARCHAR(100),
    valid_until        DATE,
    available_at       TIMESTAMPTZ,
    transmitted_at     TIMESTAMPTZ,
    deleted_at         TIMESTAMPTZ,
    created_at         TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reports_intervention_id    ON reports(intervention_id);
CREATE INDEX IF NOT EXISTS idx_reports_customer_id        ON reports(customer_id);
CREATE INDEX IF NOT EXISTS idx_reports_property_id        ON reports(property_id);
CREATE INDEX IF NOT EXISTS idx_reports_diagnostic_type_id ON reports(diagnostic_type_id);
CREATE INDEX IF NOT EXISTS idx_reports_status             ON reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_deleted_at         ON reports(deleted_at);

CREATE TRIGGER trg_reports_updated_at
    BEFORE UPDATE ON reports
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =============================================================================
-- FACTURATION
-- =============================================================================

CREATE TYPE invoice_status AS ENUM (
    'DRAFT', 'SENT', 'PARTIAL', 'PAID', 'OVERDUE', 'CANCELLED'
);

CREATE TYPE payment_method AS ENUM (
    'CARD', 'BANK_TRANSFER', 'CHECK', 'CASH', 'OTHER'
);

-- ---------------------------------------------------------------------------
-- invoices
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS invoices (
    id               UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
    number           VARCHAR(50)    UNIQUE NOT NULL,
    customer_id      UUID           NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    intervention_id  UUID           REFERENCES interventions(id) ON DELETE SET NULL,
    quote_id         UUID           REFERENCES quotes(id) ON DELETE SET NULL,
    status           invoice_status NOT NULL DEFAULT 'DRAFT',
    subtotal         NUMERIC(10,2)  NOT NULL DEFAULT 0,
    vat_amount       NUMERIC(10,2)  NOT NULL DEFAULT 0,
    total            NUMERIC(10,2)  NOT NULL DEFAULT 0,
    paid_amount      NUMERIC(10,2)  NOT NULL DEFAULT 0,
    due_date         DATE,
    sent_at          TIMESTAMPTZ,
    paid_at          TIMESTAMPTZ,
    pdf_path         VARCHAR(500),
    notes            TEXT,
    deleted_at       TIMESTAMPTZ,
    created_at       TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_invoices_customer_id     ON invoices(customer_id);
CREATE INDEX IF NOT EXISTS idx_invoices_intervention_id ON invoices(intervention_id);
CREATE INDEX IF NOT EXISTS idx_invoices_quote_id        ON invoices(quote_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status          ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_number          ON invoices(number);
CREATE INDEX IF NOT EXISTS idx_invoices_due_date        ON invoices(due_date);
CREATE INDEX IF NOT EXISTS idx_invoices_deleted_at      ON invoices(deleted_at);

CREATE TRIGGER trg_invoices_updated_at
    BEFORE UPDATE ON invoices
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------------
-- invoice_lines
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS invoice_lines (
    id          UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id  UUID          NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    description TEXT          NOT NULL,
    quantity    INTEGER       NOT NULL DEFAULT 1,
    unit_price  NUMERIC(10,2) NOT NULL,
    vat_rate    NUMERIC(5,2)  NOT NULL DEFAULT 20.00,
    total       NUMERIC(10,2) NOT NULL,
    sort_order  INTEGER       NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_invoice_lines_invoice_id ON invoice_lines(invoice_id);

-- ---------------------------------------------------------------------------
-- payments
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payments (
    id          UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id  UUID           NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    amount      NUMERIC(10,2)  NOT NULL,
    method      payment_method NOT NULL DEFAULT 'BANK_TRANSFER',
    reference   VARCHAR(255),
    paid_at     TIMESTAMPTZ    NOT NULL,
    notes       TEXT,
    created_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_invoice_id ON payments(invoice_id);
CREATE INDEX IF NOT EXISTS idx_payments_paid_at    ON payments(paid_at);

-- =============================================================================
-- NOTIFICATIONS & EMAILS
-- =============================================================================

CREATE TYPE notification_type AS ENUM (
    'NEW_PROSPECT', 'NEW_QUOTE', 'QUOTE_ACCEPTED', 'NEW_APPOINTMENT',
    'INTERVENTION_REMINDER', 'REPORT_AVAILABLE', 'INVOICE_SENT', 'INTERNAL'
);

-- ---------------------------------------------------------------------------
-- notifications
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
    id            UUID              PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID              REFERENCES users(id) ON DELETE SET NULL,
    type          notification_type NOT NULL,
    title         VARCHAR(255)      NOT NULL,
    body          TEXT,
    entity_type   VARCHAR(50),
    entity_id     UUID,
    is_read       BOOLEAN           NOT NULL DEFAULT FALSE,
    read_at       TIMESTAMPTZ,
    email_sent    BOOLEAN           NOT NULL DEFAULT FALSE,
    email_sent_at TIMESTAMPTZ,
    created_at    TIMESTAMPTZ       NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id    ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_type       ON notifications(type);
CREATE INDEX IF NOT EXISTS idx_notifications_entity     ON notifications(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read    ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);

-- ---------------------------------------------------------------------------
-- email_templates
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS email_templates (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    slug        VARCHAR(100) UNIQUE NOT NULL,
    name        VARCHAR(255) NOT NULL,
    subject     VARCHAR(255) NOT NULL,
    html_body   TEXT         NOT NULL,
    text_body   TEXT,
    variables   JSONB,
    is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_templates_slug ON email_templates(slug);

CREATE TRIGGER trg_email_templates_updated_at
    BEFORE UPDATE ON email_templates
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =============================================================================
-- CMS
-- =============================================================================

CREATE TYPE page_status AS ENUM (
    'DRAFT', 'PUBLISHED', 'ARCHIVED'
);

-- ---------------------------------------------------------------------------
-- cities (déclaré avant cms_pages car cms_pages y fait référence)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cities (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    slug        VARCHAR(100) UNIQUE NOT NULL,
    name        VARCHAR(255) NOT NULL,
    postal_code VARCHAR(10),
    department  VARCHAR(100),
    lat         NUMERIC(10,7),
    lng         NUMERIC(10,7),
    is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
    sort_order  INTEGER      NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cities_slug       ON cities(slug);
CREATE INDEX IF NOT EXISTS idx_cities_is_active  ON cities(is_active);

CREATE TRIGGER trg_cities_updated_at
    BEFORE UPDATE ON cities
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------------
-- cms_pages
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cms_pages (
    id                 UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    slug               VARCHAR(255) UNIQUE NOT NULL,
    title              VARCHAR(255) NOT NULL,
    content            TEXT,
    excerpt            TEXT,
    status             page_status  NOT NULL DEFAULT 'DRAFT',
    page_type          VARCHAR(50)  NOT NULL DEFAULT 'generic',
    diagnostic_type_id UUID         REFERENCES diagnostic_types(id) ON DELETE SET NULL,
    city_id            UUID         REFERENCES cities(id) ON DELETE SET NULL,
    published_at       TIMESTAMPTZ,
    deleted_at         TIMESTAMPTZ,
    created_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cms_pages_slug               ON cms_pages(slug);
CREATE INDEX IF NOT EXISTS idx_cms_pages_status             ON cms_pages(status);
CREATE INDEX IF NOT EXISTS idx_cms_pages_page_type          ON cms_pages(page_type);
CREATE INDEX IF NOT EXISTS idx_cms_pages_diagnostic_type_id ON cms_pages(diagnostic_type_id);
CREATE INDEX IF NOT EXISTS idx_cms_pages_city_id            ON cms_pages(city_id);
CREATE INDEX IF NOT EXISTS idx_cms_pages_deleted_at         ON cms_pages(deleted_at);

CREATE TRIGGER trg_cms_pages_updated_at
    BEFORE UPDATE ON cms_pages
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------------
-- cms_blocks
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cms_blocks (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    page_id     UUID        NOT NULL REFERENCES cms_pages(id) ON DELETE CASCADE,
    block_key   VARCHAR(100) NOT NULL,
    content     JSONB        NOT NULL,
    sort_order  INTEGER      NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    UNIQUE (page_id, block_key)
);

CREATE INDEX IF NOT EXISTS idx_cms_blocks_page_id ON cms_blocks(page_id);

CREATE TRIGGER trg_cms_blocks_updated_at
    BEFORE UPDATE ON cms_blocks
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------------
-- faqs
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS faqs (
    id                 UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    question           TEXT        NOT NULL,
    answer             TEXT        NOT NULL,
    category           VARCHAR(100),
    diagnostic_type_id UUID        REFERENCES diagnostic_types(id) ON DELETE SET NULL,
    is_published       BOOLEAN     NOT NULL DEFAULT TRUE,
    sort_order         INTEGER     NOT NULL DEFAULT 0,
    deleted_at         TIMESTAMPTZ,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_faqs_diagnostic_type_id ON faqs(diagnostic_type_id);
CREATE INDEX IF NOT EXISTS idx_faqs_is_published        ON faqs(is_published);
CREATE INDEX IF NOT EXISTS idx_faqs_deleted_at          ON faqs(deleted_at);

CREATE TRIGGER trg_faqs_updated_at
    BEFORE UPDATE ON faqs
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------------
-- testimonials
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS testimonials (
    id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    author_name  VARCHAR(255) NOT NULL,
    author_role  VARCHAR(255),
    content      TEXT         NOT NULL,
    rating       INTEGER      CHECK (rating >= 1 AND rating <= 5),
    source       VARCHAR(100),
    is_published BOOLEAN      NOT NULL DEFAULT FALSE,
    sort_order   INTEGER      NOT NULL DEFAULT 0,
    deleted_at   TIMESTAMPTZ,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_testimonials_is_published ON testimonials(is_published);
CREATE INDEX IF NOT EXISTS idx_testimonials_deleted_at   ON testimonials(deleted_at);

CREATE TRIGGER trg_testimonials_updated_at
    BEFORE UPDATE ON testimonials
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------------
-- articles
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS articles (
    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    slug            VARCHAR(255) UNIQUE NOT NULL,
    title           VARCHAR(255) NOT NULL,
    content         TEXT,
    excerpt         TEXT,
    cover_image_url VARCHAR(500),
    status          page_status  NOT NULL DEFAULT 'DRAFT',
    published_at    TIMESTAMPTZ,
    deleted_at      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_articles_slug       ON articles(slug);
CREATE INDEX IF NOT EXISTS idx_articles_status     ON articles(status);
CREATE INDEX IF NOT EXISTS idx_articles_deleted_at ON articles(deleted_at);

CREATE TRIGGER trg_articles_updated_at
    BEFORE UPDATE ON articles
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =============================================================================
-- SEO
-- =============================================================================

-- ---------------------------------------------------------------------------
-- seo_metadata
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS seo_metadata (
    id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type      VARCHAR(50) NOT NULL,
    entity_id        UUID        NOT NULL,
    title            VARCHAR(255),
    meta_description TEXT,
    canonical_url    VARCHAR(500),
    og_title         VARCHAR(255),
    og_description   TEXT,
    og_image_url     VARCHAR(500),
    is_indexable     BOOLEAN     NOT NULL DEFAULT TRUE,
    schema_json      JSONB,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (entity_type, entity_id)
);

CREATE INDEX IF NOT EXISTS idx_seo_metadata_entity ON seo_metadata(entity_type, entity_id);

CREATE TRIGGER trg_seo_metadata_updated_at
    BEFORE UPDATE ON seo_metadata
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------------
-- redirects
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS redirects (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    source_path VARCHAR(500) UNIQUE NOT NULL,
    target_path VARCHAR(500) NOT NULL,
    status_code INTEGER     NOT NULL DEFAULT 301,
    is_active   BOOLEAN     NOT NULL DEFAULT TRUE,
    hits        INTEGER     NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_redirects_source_path ON redirects(source_path);
CREATE INDEX IF NOT EXISTS idx_redirects_is_active   ON redirects(is_active);

CREATE TRIGGER trg_redirects_updated_at
    BEFORE UPDATE ON redirects
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =============================================================================
-- SETTINGS
-- =============================================================================

CREATE TABLE IF NOT EXISTS settings (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    key         VARCHAR(255) UNIQUE NOT NULL,
    value       TEXT,
    description TEXT,
    is_public   BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_settings_key       ON settings(key);
CREATE INDEX IF NOT EXISTS idx_settings_is_public ON settings(is_public);

CREATE TRIGGER trg_settings_updated_at
    BEFORE UPDATE ON settings
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =============================================================================
-- DIAGNOSTIC RULES (simulateur)
-- =============================================================================

CREATE TABLE IF NOT EXISTS diagnostic_rules (
    id                     UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    name                   VARCHAR(255) NOT NULL,
    project_type           VARCHAR(50),
    property_type          VARCHAR(50),
    construction_year_before INTEGER,
    construction_year_after  INTEGER,
    min_surface            NUMERIC(8,2),
    max_surface            NUMERIC(8,2),
    department_code        VARCHAR(5),
    is_mandatory           BOOLEAN     NOT NULL DEFAULT TRUE,
    notes                  TEXT,
    diagnostic_type_id     UUID        NOT NULL REFERENCES diagnostic_types(id) ON DELETE RESTRICT,
    is_active              BOOLEAN     NOT NULL DEFAULT TRUE,
    sort_order             INTEGER     NOT NULL DEFAULT 0,
    created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_diagnostic_rules_diagnostic_type_id ON diagnostic_rules(diagnostic_type_id);
CREATE INDEX IF NOT EXISTS idx_diagnostic_rules_project_type       ON diagnostic_rules(project_type);
CREATE INDEX IF NOT EXISTS idx_diagnostic_rules_property_type      ON diagnostic_rules(property_type);
CREATE INDEX IF NOT EXISTS idx_diagnostic_rules_is_active          ON diagnostic_rules(is_active);

CREATE TRIGGER trg_diagnostic_rules_updated_at
    BEFORE UPDATE ON diagnostic_rules
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =============================================================================
-- DONNÉES DE RÉFÉRENCE
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Rôles
-- ---------------------------------------------------------------------------
INSERT INTO roles (id, name, description)
VALUES
    (gen_random_uuid(), 'SUPER_ADMIN',   'Accès total à toutes les fonctionnalités et configurations'),
    (gen_random_uuid(), 'ADMIN',         'Administration de la plateforme'),
    (gen_random_uuid(), 'COMMERCIAL',    'Gestion des prospects, devis et clients'),
    (gen_random_uuid(), 'SECRETAIRE',    'Gestion des rendez-vous et des dossiers'),
    (gen_random_uuid(), 'DIAGNOSTIQUEUR','Réalisation des diagnostics et rédaction des rapports'),
    (gen_random_uuid(), 'COMPTA',        'Accès facturation et paiements')
ON CONFLICT (name) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Types de diagnostic (22 diagnostics)
-- ---------------------------------------------------------------------------
INSERT INTO diagnostic_types (id, slug, name, category, description, duration_minutes, is_active, sort_order)
VALUES
    (gen_random_uuid(), 'dpe',                       'Diagnostic de Performance Énergétique (DPE)',           'ENERGY',    'Évalue la performance énergétique et l''impact climatique du logement.',                                              60,  TRUE, 10),
    (gen_random_uuid(), 'amiante',                   'Diagnostic Amiante',                                    'SALE',      'Recherche et identification des matériaux contenant de l''amiante.',                                                 90,  TRUE, 20),
    (gen_random_uuid(), 'plomb',                     'Constat de Risque d''Exposition au Plomb (CREP)',        'SALE',      'Détection du plomb dans les peintures des logements construits avant 1949.',                                         60,  TRUE, 30),
    (gen_random_uuid(), 'termites',                  'Diagnostic Termites (État Parasitaire)',                 'SALE',      'Recherche d''insectes xylophages dans le bien immobilier.',                                                           45,  TRUE, 40),
    (gen_random_uuid(), 'gaz',                       'Diagnostic Gaz',                                        'SALE',      'État de l''installation intérieure de gaz pour les installations de plus de 15 ans.',                                 60,  TRUE, 50),
    (gen_random_uuid(), 'electricite',               'Diagnostic Électricité',                                'SALE',      'État de l''installation intérieure d''électricité pour les installations de plus de 15 ans.',                         60,  TRUE, 60),
    (gen_random_uuid(), 'loi-carrez',                'Mesurage Loi Carrez',                                   'SALE',      'Mesure de la surface privative des lots de copropriété lors d''une vente.',                                            45,  TRUE, 70),
    (gen_random_uuid(), 'loi-boutin',                'Mesurage Loi Boutin',                                   'RENTAL',    'Mesure de la surface habitable d''un logement mis en location.',                                                      45,  TRUE, 80),
    (gen_random_uuid(), 'erp',                       'État des Risques et Pollutions (ERP)',                   'SALE',      'Information sur les risques naturels, miniers, technologiques, sismiques et de pollution des sols.',                   30,  TRUE, 90),
    (gen_random_uuid(), 'ensa',                      'État de Nuisances Sonores Aériennes (ENSA)',             'SALE',      'Information sur l''exposition aux nuisances sonores aériennes.',                                                      30,  TRUE, 100),
    (gen_random_uuid(), 'assainissement-collectif',  'Diagnostic Assainissement Collectif',                   'SALE',      'Vérification du raccordement au réseau public d''assainissement.',                                                    60,  TRUE, 110),
    (gen_random_uuid(), 'assainissement-non-collectif','Diagnostic Assainissement Non Collectif',              'SALE',      'Contrôle des installations d''assainissement autonome (fosses septiques).',                                           90,  TRUE, 120),
    (gen_random_uuid(), 'amiante-avant-travaux',     'Repérage Amiante Avant Travaux',                        'WORKS',     'Repérage obligatoire des matériaux contenant de l''amiante avant démolition ou travaux.',                             120, TRUE, 130),
    (gen_random_uuid(), 'dta',                       'Dossier Technique Amiante (DTA)',                       'TECHNICAL', 'Constitution et mise à jour du dossier technique amiante pour les immeubles construits avant 1997.',                   120, TRUE, 140),
    (gen_random_uuid(), 'audit-energetique',         'Audit Énergétique',                                     'ENERGY',    'Audit réglementaire obligatoire pour la vente des maisons individuelles classées F ou G.',                             180, TRUE, 150),
    (gen_random_uuid(), 'dtg',                       'Diagnostic Technique Global (DTG)',                     'TECHNICAL', 'Évaluation globale de l''état technique d''un immeuble en copropriété.',                                              240, TRUE, 160),
    (gen_random_uuid(), 'pppt',                      'Plan Pluriannuel de Travaux (PPT)',                      'TECHNICAL', 'Planification des travaux de conservation de l''immeuble en copropriété.',                                            180, TRUE, 170),
    (gen_random_uuid(), 'etat-des-lieux',            'État des Lieux',                                        'RENTAL',    'Constat contradictoire de l''état du logement à l''entrée et à la sortie du locataire.',                               60,  TRUE, 180),
    (gen_random_uuid(), 'infiltrometrie',            'Test d''Infiltrométrie (Test d''Étanchéité à l''Air)',   'ENERGY',    'Mesure de la perméabilité à l''air d''un bâtiment neuf ou rénové.',                                                  120, TRUE, 190),
    (gen_random_uuid(), 'imagerie-thermique',        'Imagerie Thermique (Thermographie)',                    'ENERGY',    'Détection des déperditions thermiques par caméra infrarouge.',                                                        90,  TRUE, 200),
    (gen_random_uuid(), 'dpe-tertiaire',             'DPE Tertiaire',                                         'ENERGY',    'Diagnostic de performance énergétique pour les bâtiments à usage tertiaire.',                                          90,  TRUE, 210),
    (gen_random_uuid(), 'expertise-technique',       'Expertise Technique',                                   'TECHNICAL', 'Expertise technique générale d''un bien immobilier (fissures, humidité, structure, etc.).',                           120, TRUE, 220)
ON CONFLICT (slug) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Settings de base
-- ---------------------------------------------------------------------------
INSERT INTO settings (id, key, value, description, is_public)
VALUES
    (gen_random_uuid(), 'company.name',         'Quality''Diag',                    'Nom de l''entreprise',                        TRUE),
    (gen_random_uuid(), 'company.address',      '21 boulevard Robert Thiboust',     'Adresse postale',                             TRUE),
    (gen_random_uuid(), 'company.city',         'Serris',                           'Ville',                                       TRUE),
    (gen_random_uuid(), 'company.postal_code',  '77700',                            'Code postal',                                 TRUE),
    (gen_random_uuid(), 'company.phone',        '01 60 43 48 29',                   'Numéro de téléphone principal',               TRUE),
    (gen_random_uuid(), 'company.email',        'contact@qualitydiag.fr',           'Email de contact',                            TRUE),
    (gen_random_uuid(), 'company.hours',        'Lundi - Vendredi : 9h - 18h',      'Horaires d''ouverture',                       TRUE),
    (gen_random_uuid(), 'invoice.vat_rate',     '20',                               'Taux de TVA par défaut (%)',                   FALSE),
    (gen_random_uuid(), 'invoice.number_prefix','FAC',                              'Préfixe des numéros de facture',              FALSE),
    (gen_random_uuid(), 'quote.number_prefix',  'DEV',                              'Préfixe des numéros de devis',                FALSE),
    (gen_random_uuid(), 'quote.validity_days',  '30',                               'Durée de validité des devis (jours)',          FALSE)
ON CONFLICT (key) DO NOTHING;

-- =============================================================================
-- FIN DE MIGRATION V1
-- =============================================================================
