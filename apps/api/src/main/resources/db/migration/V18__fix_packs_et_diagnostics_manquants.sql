-- =============================================================================
-- V18 — Correction packs + ajout diagnostics manquants (DTAT, PAT)
--
-- Problèmes dans V17 :
--   1. Slugs/noms des packs 2-6 ne correspondaient pas au dump prod
--   2. Codes DTAT (Termites avant travaux) et PAT (Plomb avant travaux)
--      présents dans packs.csv mais absents de diagnostic_types
--   3. Compositions de packs incorrectes (DTAT/PAT absents, associations erronées)
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Diagnostics manquants : DTAT et PAT
-- ---------------------------------------------------------------------------
INSERT INTO diagnostic_types (slug, name, code, category, duration_minutes, is_active, sort_order)
VALUES
    ('termites-avant-travaux',   'Diagnostic Termites Avant Travaux ou Démolition', 'DTAT', 'SALE',  45,  TRUE, 95),
    ('plomb-avant-travaux',      'Diagnostic Plomb Avant Travaux/Démolition',       'PAT',  'SALE',  45,  TRUE, 35)
ON CONFLICT (slug) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 2. Réinitialisation complète des packs
--    (les slugs/noms/associations de V17 étaient basés sur des valeurs
--     inventées et non sur le dump prod)
-- ---------------------------------------------------------------------------
DELETE FROM pack_diagnostic_types;
DELETE FROM packs;

-- ---------------------------------------------------------------------------
-- 3. Re-insertion des packs avec les slugs/noms exacts du dump prod
-- ---------------------------------------------------------------------------
INSERT INTO packs (slug, name, sort_order, is_active) VALUES
    ('diagnostics-immobiliers',                            'Tous les diagnostics immobiliers obligatoires',              10, TRUE),
    ('diagnostics-obligatoires-location-appartement-maison','Diagnostics obligatoires pour la location d''appartement ou maison', 20, TRUE),
    ('diagnostics-obligatoires-vente-appartement-maison',  'Diagnostics obligatoires pour la vente d''appartement ou maison',    30, TRUE),
    ('diagnostics-obligatoires-location-local-commercial', 'Diagnostics obligatoires pour la location de local commercial',      40, TRUE),
    ('diagnostics-obligatoires-vente-local-commercial',    'Diagnostics obligatoires pour la vente de local commercial',         50, TRUE),
    ('diagnostics-obligatoires-avant-travaux-demolition',  'Diagnostics obligatoires avant travaux ou démolition',               60, TRUE),
    ('bureau-etudes',                                      'Bureau d''études',                                                   70, TRUE),
    ('bureau-controle',                                    'Bureau de contrôle',                                                 80, TRUE)
ON CONFLICT (slug) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 4. Associations pack ↔ diagnostic_types (source : packs.csv prod)
--    Codes → slugs :
--      CREP→plomb, AAV→amiante, DAPP→amiante-parties-privatives, DTA→dta,
--      CARREZ→loi-carrez, BOUTIN→loi-boutin, GAZ→gaz, ELEC→electricite,
--      TERM→termites, DPE→dpe, ERP→erp, MER→merules, PARA→parasites,
--      ASS→assainissement-non-collectif, DAAT→amiante-avant-travaux,
--      DTAT→termites-avant-travaux (nouveau), PAT→plomb-avant-travaux (nouveau),
--      PEMD→dechets-pemd, RT2012→rt2012, RT2020→rt2020, THERM→thermique,
--      VGP→vgp, CPG→controle-gaz
-- ---------------------------------------------------------------------------
WITH p  AS (SELECT slug, id FROM packs),
     dt AS (SELECT slug, id FROM diagnostic_types)
INSERT INTO pack_diagnostic_types (pack_id, diagnostic_type_id, sort_order)
SELECT p.id, dt.id, v.sort_order
FROM (VALUES
    -- Pack 1 : tous les diagnostics immobiliers
    ('diagnostics-immobiliers', 'plomb',                       10),
    ('diagnostics-immobiliers', 'amiante',                     20),
    ('diagnostics-immobiliers', 'amiante-parties-privatives',  25),
    ('diagnostics-immobiliers', 'dta',                         30),
    ('diagnostics-immobiliers', 'loi-carrez',                  40),
    ('diagnostics-immobiliers', 'loi-boutin',                  50),
    ('diagnostics-immobiliers', 'gaz',                         60),
    ('diagnostics-immobiliers', 'electricite',                 70),
    ('diagnostics-immobiliers', 'termites',                    80),
    ('diagnostics-immobiliers', 'dpe',                         90),
    ('diagnostics-immobiliers', 'erp',                        100),
    ('diagnostics-immobiliers', 'merules',                    110),
    ('diagnostics-immobiliers', 'parasites',                  120),
    ('diagnostics-immobiliers', 'assainissement-non-collectif',130),
    ('diagnostics-immobiliers', 'amiante-avant-travaux',      140),
    ('diagnostics-immobiliers', 'termites-avant-travaux',     150),
    ('diagnostics-immobiliers', 'plomb-avant-travaux',        160),

    -- Pack 2 : location appartement/maison
    ('diagnostics-obligatoires-location-appartement-maison', 'plomb',                      10),
    ('diagnostics-obligatoires-location-appartement-maison', 'amiante-parties-privatives', 20),
    ('diagnostics-obligatoires-location-appartement-maison', 'loi-boutin',                 30),
    ('diagnostics-obligatoires-location-appartement-maison', 'gaz',                        40),
    ('diagnostics-obligatoires-location-appartement-maison', 'electricite',                50),
    ('diagnostics-obligatoires-location-appartement-maison', 'dpe',                        60),
    ('diagnostics-obligatoires-location-appartement-maison', 'erp',                        70),

    -- Pack 3 : vente appartement/maison
    ('diagnostics-obligatoires-vente-appartement-maison', 'plomb',      10),
    ('diagnostics-obligatoires-vente-appartement-maison', 'amiante',    20),
    ('diagnostics-obligatoires-vente-appartement-maison', 'loi-carrez', 30),
    ('diagnostics-obligatoires-vente-appartement-maison', 'gaz',        40),
    ('diagnostics-obligatoires-vente-appartement-maison', 'electricite',50),
    ('diagnostics-obligatoires-vente-appartement-maison', 'termites',   60),
    ('diagnostics-obligatoires-vente-appartement-maison', 'dpe',        70),
    ('diagnostics-obligatoires-vente-appartement-maison', 'erp',        80),

    -- Pack 4 : location local commercial
    ('diagnostics-obligatoires-location-local-commercial', 'dta',      10),
    ('diagnostics-obligatoires-location-local-commercial', 'termites', 20),
    ('diagnostics-obligatoires-location-local-commercial', 'dpe',      30),
    ('diagnostics-obligatoires-location-local-commercial', 'erp',      40),

    -- Pack 5 : vente local commercial
    ('diagnostics-obligatoires-vente-local-commercial', 'dta',       10),
    ('diagnostics-obligatoires-vente-local-commercial', 'loi-carrez',20),
    ('diagnostics-obligatoires-vente-local-commercial', 'termites',  30),
    ('diagnostics-obligatoires-vente-local-commercial', 'dpe',       40),
    ('diagnostics-obligatoires-vente-local-commercial', 'erp',       50),

    -- Pack 6 : avant travaux / démolition
    ('diagnostics-obligatoires-avant-travaux-demolition', 'amiante-avant-travaux', 10),
    ('diagnostics-obligatoires-avant-travaux-demolition', 'termites-avant-travaux',20),
    ('diagnostics-obligatoires-avant-travaux-demolition', 'plomb-avant-travaux',   30),
    ('diagnostics-obligatoires-avant-travaux-demolition', 'dechets-pemd',          40),

    -- Pack 7 : bureau d'études
    ('bureau-etudes', 'rt2012',    10),
    ('bureau-etudes', 'rt2020',    20),
    ('bureau-etudes', 'thermique', 30),

    -- Pack 8 : bureau de contrôle
    ('bureau-controle', 'vgp',         10),
    ('bureau-controle', 'controle-gaz',20)

) AS v(pack_slug, diag_slug, sort_order)
JOIN p  ON p.slug  = v.pack_slug
JOIN dt ON dt.slug = v.diag_slug
ON CONFLICT (pack_id, diagnostic_type_id) DO NOTHING;

-- =============================================================================
-- FIN MIGRATION V18
