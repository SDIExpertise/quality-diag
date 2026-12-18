-- ─────────────────────────────────────────────────────────────────
-- Sprint 3 — Qualification du devis : colonnes session + règles diagnostics
-- ─────────────────────────────────────────────────────────────────

ALTER TABLE quote_sessions
    ADD COLUMN property_details    JSONB,
    ADD COLUMN selected_diag_slugs JSONB,
    ADD COLUMN estimate_snapshot   JSONB,
    ADD COLUMN contact_details     JSONB;

-- V1 créait déjà "diagnostic_rules" avec un schéma obsolète (project_type, property_type,
-- construction_year_*, FK diagnostic_type_id). Le moteur de qualification Sprint 3
-- redéfinit la table avec un modèle slug-based + JSONB.
DROP TABLE IF EXISTS diagnostic_rules CASCADE;

CREATE TABLE diagnostic_rules (
    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    diagnostic_slug VARCHAR(80) NOT NULL,
    project_types   JSONB       NOT NULL DEFAULT '[]',   -- ["SALE","RENT",...]
    property_types  JSONB       NOT NULL DEFAULT '[]',   -- ["MAISON","APPARTEMENT",...]
    build_year_max  INT,                                  -- NULL = pas de borne supérieure
    build_year_min  INT,                                  -- NULL = pas de borne inférieure
    rule_status     VARCHAR(30) NOT NULL,                 -- APPLICABLE|SELECTED_BY_DEFAULT|TO_CONFIRM|NOT_APPLICABLE
    explanation     TEXT        NOT NULL DEFAULT '',
    is_active       BOOLEAN     NOT NULL DEFAULT TRUE,
    display_order   INT         NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_diag_rules_slug ON diagnostic_rules(diagnostic_slug) WHERE is_active;
