-- ─────────────────────────────────────────────────────────────────
-- Sprint 2 — Content, reviews, FAQs, professional leads
-- ─────────────────────────────────────────────────────────────────

-- ── Diagnostics éditoriaux ──────────────────────────────────────
CREATE TABLE content_diagnostics (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    slug            VARCHAR(80)     NOT NULL UNIQUE,
    name            VARCHAR(100)    NOT NULL,
    category        VARCHAR(30)     NOT NULL, -- vente | location | travaux | energie | technique
    short_description TEXT          NOT NULL,
    full_description  TEXT          NOT NULL,
    use_cases       JSONB           NOT NULL DEFAULT '[]',   -- TEXT[]
    duration        VARCHAR(150),
    validity        VARCHAR(300),
    required_documents JSONB        NOT NULL DEFAULT '[]',   -- TEXT[]
    illustration_path  VARCHAR(255),
    illustration_alt   VARCHAR(255),
    display_order   SMALLINT        NOT NULL DEFAULT 0,
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    seo_title       VARCHAR(200),
    seo_description VARCHAR(500),
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_content_diagnostics_slug     ON content_diagnostics(slug);
CREATE INDEX idx_content_diagnostics_category ON content_diagnostics(category);
CREATE INDEX idx_content_diagnostics_order    ON content_diagnostics(display_order);

-- ── FAQs par diagnostic ─────────────────────────────────────────
CREATE TABLE content_diagnostic_faqs (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    diagnostic_id   UUID            NOT NULL REFERENCES content_diagnostics(id) ON DELETE CASCADE,
    question        TEXT            NOT NULL,
    answer          TEXT            NOT NULL,
    display_order   SMALLINT        NOT NULL DEFAULT 0
);

CREATE INDEX idx_content_diag_faqs_diag ON content_diagnostic_faqs(diagnostic_id, display_order);

-- ── Interventions éditoriales ───────────────────────────────────
CREATE TABLE content_interventions (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    slug            VARCHAR(80)     NOT NULL UNIQUE,
    num             VARCHAR(10)     NOT NULL,
    name            VARCHAR(100)    NOT NULL,
    title           VARCHAR(200)    NOT NULL,
    sub_title       VARCHAR(300),
    intro           TEXT,
    diagnostic_slugs JSONB          NOT NULL DEFAULT '[]',   -- TEXT[]
    etapes          JSONB           NOT NULL DEFAULT '[]',   -- [{num, titre, desc}]
    documents       JSONB           NOT NULL DEFAULT '[]',   -- TEXT[]
    bon_a_savoir    TEXT,
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    seo_title       VARCHAR(200),
    seo_description VARCHAR(500),
    display_order   SMALLINT        NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_content_interventions_slug  ON content_interventions(slug);
CREATE INDEX idx_content_interventions_order ON content_interventions(display_order);

-- ── FAQs générales (homepage, global) ──────────────────────────
-- V1 créait déjà "faqs" avec un schéma obsolète (is_published, sort_order, deleted_at).
-- On la remplace ici par le schéma courant (context, is_active, display_order).
DROP TABLE IF EXISTS faqs CASCADE;

CREATE TABLE faqs (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    context         VARCHAR(50)     NOT NULL DEFAULT 'homepage', -- homepage | global
    question        TEXT            NOT NULL,
    answer          TEXT            NOT NULL,
    display_order   SMALLINT        NOT NULL DEFAULT 0,
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_faqs_context ON faqs(context, display_order) WHERE is_active;

-- ── Avis clients ────────────────────────────────────────────────
CREATE TABLE reviews (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    author_name     VARCHAR(100)    NOT NULL,
    city            VARCHAR(100),
    rating          SMALLINT        NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment         TEXT            NOT NULL,
    source          VARCHAR(50),    -- Google | Pages Jaunes | ...
    review_date     DATE,
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    display_order   SMALLINT        NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reviews_active ON reviews(display_order) WHERE is_active;

-- ── Leads professionnels ────────────────────────────────────────
CREATE TABLE professional_leads (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    contact_name    VARCHAR(200)    NOT NULL,
    company_name    VARCHAR(200),
    email           VARCHAR(255)    NOT NULL,
    phone           VARCHAR(30),
    message         TEXT,
    source          VARCHAR(80),    -- professionnels-page | ...
    status          VARCHAR(30)     NOT NULL DEFAULT 'NEW', -- NEW | CONTACTED | QUALIFIED | LOST
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_professional_leads_status ON professional_leads(status, created_at DESC);
