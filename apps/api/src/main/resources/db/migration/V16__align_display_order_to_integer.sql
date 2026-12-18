-- =============================================================================
-- V16 — Aligne display_order sur INTEGER
-- V8 avait créé ces colonnes en SMALLINT alors que les entités JPA les mappent
-- en `int` (Types#INTEGER) → la validation de schéma Hibernate échoue.
-- =============================================================================

ALTER TABLE content_diagnostics       ALTER COLUMN display_order TYPE INTEGER;
ALTER TABLE content_diagnostic_faqs   ALTER COLUMN display_order TYPE INTEGER;
ALTER TABLE content_interventions     ALTER COLUMN display_order TYPE INTEGER;
ALTER TABLE faqs                      ALTER COLUMN display_order TYPE INTEGER;
ALTER TABLE reviews                   ALTER COLUMN display_order TYPE INTEGER;
