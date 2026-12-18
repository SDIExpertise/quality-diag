-- ─────────────────────────────────────────────────────────────────
-- Sprint 2 — Tarification minimale (fixed + tiers surface)
-- Enrichie en Sprint 3 avec pricing_versions / pricing_rules.
-- ─────────────────────────────────────────────────────────────────

CREATE TABLE pricing_diagnostic_configs (
    id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    diagnostic_slug     VARCHAR(80) NOT NULL UNIQUE,
    -- Prix de base en centimes d'euros (évite les flottants)
    base_price_eur_cents INT        NOT NULL CHECK (base_price_eur_cents >= 0),
    -- Tranches surface : [{maxSqm: 50, priceEurCents: 9000}, ...]
    -- Si NULL → prix fixe (base_price_eur_cents s'applique)
    surface_tiers       JSONB,
    -- Méthode : FIXED | SURFACE_TIERS
    pricing_method      VARCHAR(30) NOT NULL DEFAULT 'FIXED',
    -- Prix minimum garanti (peut différer du base si tiers)
    min_price_eur_cents INT         NOT NULL DEFAULT 0,
    is_estimate         BOOLEAN     NOT NULL DEFAULT TRUE,
    is_active           BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pricing_diag_slug ON pricing_diagnostic_configs(diagnostic_slug) WHERE is_active;
