-- V19 — Restaure le schéma CMS de la table faqs
-- V8 avait remplacé la table faqs (CMS) par un schéma "homepage" (context/is_active/display_order).
-- On renomme la table existante en homepage_faqs, puis on recrée faqs avec le schéma CMS.

-- 1. Renommer la table homepage FAQ existante
ALTER TABLE faqs RENAME TO homepage_faqs;

-- 2. Créer la nouvelle table faqs avec le schéma CMS
CREATE TABLE faqs (
    id                 UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    question           TEXT         NOT NULL,
    answer             TEXT         NOT NULL,
    category           VARCHAR(100),
    diagnostic_type_id UUID         REFERENCES diagnostic_types(id) ON DELETE SET NULL,
    is_published       BOOLEAN      NOT NULL DEFAULT TRUE,
    sort_order         INTEGER      NOT NULL DEFAULT 0,
    deleted_at         TIMESTAMPTZ,
    created_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_faqs_diagnostic_type_id ON faqs(diagnostic_type_id);
CREATE INDEX IF NOT EXISTS idx_faqs_is_published        ON faqs(is_published);
CREATE INDEX IF NOT EXISTS idx_faqs_deleted_at          ON faqs(deleted_at);
