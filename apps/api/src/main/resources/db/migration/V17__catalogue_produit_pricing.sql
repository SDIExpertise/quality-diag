-- =============================================================================
-- V17 — Catalogue produit complet : property_categories, areas, packs,
--        grille de prix par zone, DPE/assainissement standalone,
--        algorithme de remise pack, règles tunnel.
-- Source : prod/data/diagnostics_prix.csv + dump 2026-12-18
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. PROPERTY CATEGORIES (types de bien)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS property_categories (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    alias       VARCHAR(20) UNIQUE NOT NULL,  -- appartement|maison|commerce|autre
    name        VARCHAR(100) NOT NULL,
    sort_order  INTEGER     NOT NULL DEFAULT 0
);

INSERT INTO property_categories (alias, name, sort_order) VALUES
    ('appartement', 'Appartement',       10),
    ('maison',      'Maison',            20),
    ('commerce',    'Local commercial',  30),
    ('autre',       'Autre',             40)
ON CONFLICT (alias) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 2. AREAS (zones surface × type de bien)
--    Codes : A1-A7 appartement (pièces), M1-M7 maison (m²), C1-C7 commerce (m²)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS areas (
    id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    code                 VARCHAR(5)  UNIQUE NOT NULL,
    label                VARCHAR(60) NOT NULL,
    property_category_id UUID        NOT NULL REFERENCES property_categories(id) ON DELETE RESTRICT,
    sort_order           INTEGER     NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_areas_property_category ON areas(property_category_id);

INSERT INTO areas (code, label, property_category_id, sort_order)
SELECT v.code, v.label, pc.id, v.sort_order
FROM (VALUES
    ('A1', 'T1',         'appartement', 10),
    ('A2', 'T2',         'appartement', 20),
    ('A3', 'T3',         'appartement', 30),
    ('A4', 'T4',         'appartement', 40),
    ('A5', 'T5',         'appartement', 50),
    ('A6', 'T6',         'appartement', 60),
    ('A7', 'T7 et +',    'appartement', 70),
    ('M1', '0-30 m²',    'maison',      10),
    ('M2', '30-70 m²',   'maison',      20),
    ('M3', '70-120 m²',  'maison',      30),
    ('M4', '120-180 m²', 'maison',      40),
    ('M5', '180-250 m²', 'maison',      50),
    ('M6', '250-300 m²', 'maison',      60),
    ('M7', '300 m² et +','maison',      70),
    ('C1', '0-30 m²',    'commerce',    10),
    ('C2', '30-60 m²',   'commerce',    20),
    ('C3', '60-100 m²',  'commerce',    30),
    ('C4', '100-200 m²', 'commerce',    40),
    ('C5', '200-400 m²', 'commerce',    50),
    ('C6', '400-800 m²', 'commerce',    60),
    ('C7', '800 m² et +','commerce',    70)
) AS v(code, label, alias, sort_order)
JOIN property_categories pc ON pc.alias = v.alias
ON CONFLICT (code) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 3. CODE COURT sur diagnostic_types (CREP, AAV, DPE…)
-- ---------------------------------------------------------------------------
ALTER TABLE diagnostic_types ADD COLUMN IF NOT EXISTS code VARCHAR(10) UNIQUE;

-- Mise à jour des types existants avec leur code prod
UPDATE diagnostic_types SET code = 'CREP'  WHERE slug = 'plomb'                    AND code IS NULL;
UPDATE diagnostic_types SET code = 'AAV'   WHERE slug = 'amiante'                  AND code IS NULL;
UPDATE diagnostic_types SET code = 'DTA'   WHERE slug = 'dta'                      AND code IS NULL;
UPDATE diagnostic_types SET code = 'CARREZ'WHERE slug = 'loi-carrez'               AND code IS NULL;
UPDATE diagnostic_types SET code = 'BOUTIN'WHERE slug = 'loi-boutin'               AND code IS NULL;
UPDATE diagnostic_types SET code = 'GAZ'   WHERE slug = 'gaz'                      AND code IS NULL;
UPDATE diagnostic_types SET code = 'ELEC'  WHERE slug = 'electricite'              AND code IS NULL;
UPDATE diagnostic_types SET code = 'TERM'  WHERE slug = 'termites'                 AND code IS NULL;
UPDATE diagnostic_types SET code = 'DPE'   WHERE slug = 'dpe'                      AND code IS NULL;
UPDATE diagnostic_types SET code = 'ERP'   WHERE slug = 'erp'                      AND code IS NULL;
UPDATE diagnostic_types SET code = 'ASS'   WHERE slug = 'assainissement-non-collectif' AND code IS NULL;
UPDATE diagnostic_types SET code = 'DAAT'  WHERE slug = 'amiante-avant-travaux'    AND code IS NULL;

-- Nouveaux types absents du schéma initial
INSERT INTO diagnostic_types (slug, name, code, category, duration_minutes, is_active, sort_order) VALUES
    ('amiante-parties-privatives', 'Diagnostic Amiante Parties Privatives (DAPP)', 'DAPP',  'SALE',      60,  TRUE, 25),
    ('merules',                    'Diagnostic Mérules',                             'MER',   'SALE',      45,  TRUE, 45),
    ('parasites',                  'État Parasitaire (Parasites / Xylophages)',       'PARA',  'SALE',      45,  TRUE, 42),
    ('assainissement-pack',        'Diagnostic Assainissement (en pack)',             'ASS2',  'SALE',      60,  TRUE, 112),
    ('dechets-pemd',               'Diagnostic Déchets PEMD',                        'PEMD',  'WORKS',     60,  TRUE, 135),
    ('rt2012',                     'Étude Thermique RT 2012',                        'RT2012','ENERGY',   120, TRUE, 230),
    ('rt2020',                     'Étude Thermique RE 2020',                        'RT2020','ENERGY',   120, TRUE, 235),
    ('thermique',                  'Audit Thermique',                                'THERM', 'ENERGY',   180, TRUE, 240),
    ('vgp',                        'Vérification Générale Périodique (VGP)',          'VGP',   'TECHNICAL',120, TRUE, 250),
    ('controle-gaz',               'Contrôle Installation Gaz (Prévention)',          'CPG',   'TECHNICAL', 90, TRUE, 255)
ON CONFLICT (slug) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 4. GRILLE DE PRIX PAR ZONE (diagnostic × area → prix en centimes)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS diagnostic_area_prices (
    id                 UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
    diagnostic_type_id UUID    NOT NULL REFERENCES diagnostic_types(id) ON DELETE CASCADE,
    area_id            UUID    NOT NULL REFERENCES areas(id) ON DELETE CASCADE,
    price_cents        INTEGER NOT NULL CHECK (price_cents >= 0),
    is_active          BOOLEAN NOT NULL DEFAULT TRUE,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (diagnostic_type_id, area_id)
);

CREATE INDEX IF NOT EXISTS idx_diag_area_prices_diag ON diagnostic_area_prices(diagnostic_type_id);
CREATE INDEX IF NOT EXISTS idx_diag_area_prices_area ON diagnostic_area_prices(area_id);

-- Insertion via CTE pour résoudre les UUIDs par slug/code
WITH dt AS (SELECT slug, code, id FROM diagnostic_types),
     ar AS (SELECT code, id FROM areas)
INSERT INTO diagnostic_area_prices (diagnostic_type_id, area_id, price_cents)
SELECT dt.id, ar.id, v.price_cents
FROM (VALUES
    -- CREP (plomb) — appartement T1-T7
    ('plomb','A1', 4000), ('plomb','A2', 4500), ('plomb','A3', 5000),
    ('plomb','A4', 5500), ('plomb','A5', 6000), ('plomb','A6', 6500), ('plomb','A7', 7000),
    -- CREP — maison M1-M7
    ('plomb','M1', 5000), ('plomb','M2', 5500), ('plomb','M3', 6000),
    ('plomb','M4', 6000), ('plomb','M5', 7000), ('plomb','M6', 7000), ('plomb','M7', 8000),

    -- AAV (amiante avant vente) — appartement
    ('amiante','A1', 5000), ('amiante','A2', 5500), ('amiante','A3', 6000),
    ('amiante','A4', 6000), ('amiante','A5', 7000), ('amiante','A6', 7000), ('amiante','A7', 8000),
    -- AAV — maison
    ('amiante','M1', 5000), ('amiante','M2', 5500), ('amiante','M3', 6000),
    ('amiante','M4', 6000), ('amiante','M5', 7000), ('amiante','M6', 7000), ('amiante','M7', 8000),

    -- DAPP (amiante parties privatives — location) — appartement
    ('amiante-parties-privatives','A1', 4000), ('amiante-parties-privatives','A2', 4000),
    ('amiante-parties-privatives','A3', 5000), ('amiante-parties-privatives','A4', 5000),
    ('amiante-parties-privatives','A5', 6000), ('amiante-parties-privatives','A6', 6000),
    ('amiante-parties-privatives','A7', 7000),
    -- DAPP — maison
    ('amiante-parties-privatives','M1', 4000), ('amiante-parties-privatives','M2', 4000),
    ('amiante-parties-privatives','M3', 5000), ('amiante-parties-privatives','M4', 5000),
    ('amiante-parties-privatives','M5', 6000), ('amiante-parties-privatives','M6', 6000),
    ('amiante-parties-privatives','M7', 7000),

    -- DTA — commerce uniquement
    ('dta','C1',  7000), ('dta','C2',  7000), ('dta','C3',  9000),
    ('dta','C4', 12000), ('dta','C5', 12000), ('dta','C6', 13000), ('dta','C7', 15000),

    -- CARREZ (loi-carrez) — appartement
    ('loi-carrez','A1', 6000), ('loi-carrez','A2', 6500), ('loi-carrez','A3', 7000),
    ('loi-carrez','A4', 7500), ('loi-carrez','A5', 8000), ('loi-carrez','A6', 8500),
    ('loi-carrez','A7',11000),
    -- CARREZ — maison
    ('loi-carrez','M1', 6000), ('loi-carrez','M2', 6500), ('loi-carrez','M3', 7000),
    ('loi-carrez','M4', 7500), ('loi-carrez','M5', 8000), ('loi-carrez','M6', 6000),
    ('loi-carrez','M7',11000),
    -- CARREZ — commerce
    ('loi-carrez','C1', 7000), ('loi-carrez','C2', 7000), ('loi-carrez','C3',  8000),
    ('loi-carrez','C4', 9000), ('loi-carrez','C5',10000), ('loi-carrez','C6', 11000),
    ('loi-carrez','C7',15000),

    -- BOUTIN (loi-boutin) — appartement
    ('loi-boutin','A1', 5000), ('loi-boutin','A2', 5500), ('loi-boutin','A3', 6000),
    ('loi-boutin','A4', 6500), ('loi-boutin','A5', 7000), ('loi-boutin','A6', 7500),
    ('loi-boutin','A7', 8500),
    -- BOUTIN — maison
    ('loi-boutin','M1',  5000), ('loi-boutin','M2',  6000), ('loi-boutin','M3',  7000),
    ('loi-boutin','M4',  8000), ('loi-boutin','M5', 10000), ('loi-boutin','M6', 15000),
    ('loi-boutin','M7', 30000),
    -- BOUTIN — commerce
    ('loi-boutin','C1', 7000), ('loi-boutin','C2', 7000), ('loi-boutin','C3',  7000),
    ('loi-boutin','C4', 8000), ('loi-boutin','C5', 8000), ('loi-boutin','C6', 10000),
    ('loi-boutin','C7',12000),

    -- GAZ — appartement
    ('gaz','A1', 4000), ('gaz','A2', 4000), ('gaz','A3', 4000),
    ('gaz','A4', 4000), ('gaz','A5', 5000), ('gaz','A6', 5000), ('gaz','A7', 5000),
    -- GAZ — maison
    ('gaz','M1', 4000), ('gaz','M2', 4000), ('gaz','M3', 4000),
    ('gaz','M4', 4000), ('gaz','M5', 5000), ('gaz','M6', 6000), ('gaz','M7', 5000),

    -- ELEC — appartement
    ('electricite','A1', 3000), ('electricite','A2', 4000), ('electricite','A3', 5000),
    ('electricite','A4', 5500), ('electricite','A5', 6000), ('electricite','A6', 6500),
    ('electricite','A7', 7000),
    -- ELEC — maison
    ('electricite','M1', 3000), ('electricite','M2', 4000), ('electricite','M3', 5000),
    ('electricite','M4', 5500), ('electricite','M5', 6000), ('electricite','M6', 6000),
    ('electricite','M7', 7000),

    -- TERM (termites) — appartement
    ('termites','A1', 3000), ('termites','A2', 3000), ('termites','A3', 4000),
    ('termites','A4', 4000), ('termites','A5', 5000), ('termites','A6', 6000),
    ('termites','A7', 7000),
    -- TERM — maison
    ('termites','M1', 3000), ('termites','M2', 3000), ('termites','M3', 4000),
    ('termites','M4', 4000), ('termites','M5', 5000), ('termites','M6', 6000),
    ('termites','M7', 7000),
    -- TERM — commerce
    ('termites','C1', 7000), ('termites','C2', 7000), ('termites','C3',  8000),
    ('termites','C4', 8000), ('termites','C5',10000), ('termites','C6', 11000),
    ('termites','C7',12000),

    -- DPE — appartement
    ('dpe','A1', 7000), ('dpe','A2', 8000), ('dpe','A3', 8500),
    ('dpe','A4', 9000), ('dpe','A5', 9500), ('dpe','A6', 9500), ('dpe','A7',11000),
    -- DPE — maison
    ('dpe','M1', 7000), ('dpe','M2', 8000), ('dpe','M3',  8500),
    ('dpe','M4', 9000), ('dpe','M5', 9500), ('dpe','M6', 10000), ('dpe','M7',11000),
    -- DPE — commerce
    ('dpe','C1', 6500), ('dpe','C2', 7500), ('dpe','C3',  8500),
    ('dpe','C4', 9000), ('dpe','C5',10000), ('dpe','C6', 10500), ('dpe','C7',11500),

    -- ERP — flat 15€ partout
    ('erp','A1',1500),('erp','A2',1500),('erp','A3',1500),('erp','A4',1500),
    ('erp','A5',1500),('erp','A6',1500),('erp','A7',1500),
    ('erp','M1',1500),('erp','M2',1500),('erp','M3',1500),('erp','M4',1500),
    ('erp','M5',1500),('erp','M6',1500),('erp','M7',1500),
    ('erp','C1',1500),('erp','C2',1500),('erp','C3',1500),('erp','C4',1500),
    ('erp','C5',1500),('erp','C6',1500),('erp','C7',1500),

    -- MER (mérules) — appartement
    ('merules','A1', 4000), ('merules','A2', 4000), ('merules','A3', 4000),
    ('merules','A4', 5000), ('merules','A5', 6000), ('merules','A6', 7000),
    ('merules','A7', 8000),
    -- MER — maison
    ('merules','M1',  6000), ('merules','M2',  6000), ('merules','M3',  7000),
    ('merules','M4',  8000), ('merules','M5', 10000), ('merules','M6', 15000),
    ('merules','M7', 25000),
    -- MER — commerce
    ('merules','C1',10000), ('merules','C2',10000), ('merules','C3',10000),
    ('merules','C4',15000), ('merules','C5',15000), ('merules','C6',15000),
    ('merules','C7',20000),

    -- PARA (état parasitaire) — appartement
    ('parasites','A1', 4000), ('parasites','A2', 4000), ('parasites','A3', 4000),
    ('parasites','A4', 5000), ('parasites','A5', 6000), ('parasites','A6', 7000),
    ('parasites','A7', 8000),
    -- PARA — maison
    ('parasites','M1',  6000), ('parasites','M2',  6000), ('parasites','M3',  7000),
    ('parasites','M4',  8000), ('parasites','M5', 10000), ('parasites','M6', 15000),
    ('parasites','M7', 30000),
    -- PARA — commerce
    ('parasites','C1',10000), ('parasites','C2',10000), ('parasites','C3',10000),
    ('parasites','C4',16000), ('parasites','C5',18000), ('parasites','C6',21000),
    ('parasites','C7',25000),

    -- ASS (assainissement en pack) — appartement flat 100€
    ('assainissement-non-collectif','A1',10000), ('assainissement-non-collectif','A2',10000),
    ('assainissement-non-collectif','A3',10000), ('assainissement-non-collectif','A4',10000),
    ('assainissement-non-collectif','A5',10000), ('assainissement-non-collectif','A6',10000),
    ('assainissement-non-collectif','A7',10000),
    -- ASS — maison
    ('assainissement-non-collectif','M1',12000), ('assainissement-non-collectif','M2',13000),
    ('assainissement-non-collectif','M3',13000), ('assainissement-non-collectif','M4',15000),
    ('assainissement-non-collectif','M5',17000), ('assainissement-non-collectif','M6',20000),
    ('assainissement-non-collectif','M7',25000),
    -- ASS — commerce
    ('assainissement-non-collectif','C1',12000), ('assainissement-non-collectif','C2',12000),
    ('assainissement-non-collectif','C3',13000), ('assainissement-non-collectif','C4',13000),
    ('assainissement-non-collectif','C5',15000), ('assainissement-non-collectif','C6',16000),
    ('assainissement-non-collectif','C7',18000)

) AS v(diag_slug, area_code, price_cents)
JOIN dt ON dt.slug = v.diag_slug
JOIN ar ON ar.code = v.area_code
ON CONFLICT (diagnostic_type_id, area_id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 5. PACKS
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS packs (
    id         UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    slug       VARCHAR(100) UNIQUE NOT NULL,
    name       VARCHAR(255) NOT NULL,
    sort_order INTEGER      NOT NULL DEFAULT 0,
    is_active  BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pack_diagnostic_types (
    pack_id            UUID NOT NULL REFERENCES packs(id) ON DELETE CASCADE,
    diagnostic_type_id UUID NOT NULL REFERENCES diagnostic_types(id) ON DELETE CASCADE,
    sort_order         INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (pack_id, diagnostic_type_id)
);

CREATE INDEX IF NOT EXISTS idx_pack_diag_pack_id ON pack_diagnostic_types(pack_id);
CREATE INDEX IF NOT EXISTS idx_pack_diag_diag_id ON pack_diagnostic_types(diagnostic_type_id);

INSERT INTO packs (slug, name, sort_order) VALUES
    ('diagnostics-immobiliers',                       'Tous les diagnostics immobiliers obligatoires', 10),
    ('diagnostics-obligatoires-location-habitation',  'Diagnostics obligatoires — Location habitation',20),
    ('diagnostics-obligatoires-vente-habitation',     'Diagnostics obligatoires — Vente habitation',   30),
    ('diagnostics-obligatoires-location-commerce',    'Diagnostics obligatoires — Location commerce',  40),
    ('diagnostics-obligatoires-vente-commerce',       'Diagnostics obligatoires — Vente commerce',     50),
    ('diagnostics-avant-travaux',                     'Diagnostics obligatoires avant travaux',         60),
    ('bureau-etudes',                                 'Bureau d''études',                               70),
    ('bureau-controle',                               'Bureau de contrôle',                             80)
ON CONFLICT (slug) DO NOTHING;

-- Associations pack ↔ diagnostic_types (par slug)
WITH p AS (SELECT slug, id FROM packs),
     dt AS (SELECT slug, id FROM diagnostic_types)
INSERT INTO pack_diagnostic_types (pack_id, diagnostic_type_id, sort_order)
SELECT p.id, dt.id, v.sort_order
FROM (VALUES
    -- Pack 1 : tous les diagnostics obligatoires
    ('diagnostics-immobiliers', 'plomb',                     10),
    ('diagnostics-immobiliers', 'amiante',                   20),
    ('diagnostics-immobiliers', 'amiante-parties-privatives',25),
    ('diagnostics-immobiliers', 'dta',                       30),
    ('diagnostics-immobiliers', 'loi-carrez',                40),
    ('diagnostics-immobiliers', 'loi-boutin',                50),
    ('diagnostics-immobiliers', 'gaz',                       60),
    ('diagnostics-immobiliers', 'electricite',               70),
    ('diagnostics-immobiliers', 'termites',                  80),
    ('diagnostics-immobiliers', 'dpe',                       90),
    ('diagnostics-immobiliers', 'erp',                      100),
    ('diagnostics-immobiliers', 'merules',                  110),
    ('diagnostics-immobiliers', 'parasites',                120),
    ('diagnostics-immobiliers', 'assainissement-non-collectif',130),
    ('diagnostics-immobiliers', 'amiante-avant-travaux',    140),

    -- Pack 2 : location habitation
    ('diagnostics-obligatoires-location-habitation', 'plomb',                     10),
    ('diagnostics-obligatoires-location-habitation', 'amiante-parties-privatives',20),
    ('diagnostics-obligatoires-location-habitation', 'loi-boutin',                30),
    ('diagnostics-obligatoires-location-habitation', 'gaz',                       40),
    ('diagnostics-obligatoires-location-habitation', 'electricite',               50),
    ('diagnostics-obligatoires-location-habitation', 'dpe',                       60),
    ('diagnostics-obligatoires-location-habitation', 'erp',                       70),

    -- Pack 3 : vente habitation
    ('diagnostics-obligatoires-vente-habitation', 'plomb',       10),
    ('diagnostics-obligatoires-vente-habitation', 'amiante',     20),
    ('diagnostics-obligatoires-vente-habitation', 'loi-carrez',  30),
    ('diagnostics-obligatoires-vente-habitation', 'gaz',         40),
    ('diagnostics-obligatoires-vente-habitation', 'electricite', 50),
    ('diagnostics-obligatoires-vente-habitation', 'termites',    60),
    ('diagnostics-obligatoires-vente-habitation', 'dpe',         70),
    ('diagnostics-obligatoires-vente-habitation', 'erp',         80),

    -- Pack 4 : location commerce
    ('diagnostics-obligatoires-location-commerce', 'dta',      10),
    ('diagnostics-obligatoires-location-commerce', 'termites', 20),
    ('diagnostics-obligatoires-location-commerce', 'dpe',      30),
    ('diagnostics-obligatoires-location-commerce', 'erp',      40),

    -- Pack 5 : vente commerce
    ('diagnostics-obligatoires-vente-commerce', 'dta',       10),
    ('diagnostics-obligatoires-vente-commerce', 'loi-carrez',20),
    ('diagnostics-obligatoires-vente-commerce', 'termites',  30),
    ('diagnostics-obligatoires-vente-commerce', 'dpe',       40),
    ('diagnostics-obligatoires-vente-commerce', 'erp',       50),

    -- Pack 6 : avant travaux
    ('diagnostics-avant-travaux', 'amiante-avant-travaux', 10),
    ('diagnostics-avant-travaux', 'dta',                   20),
    ('diagnostics-avant-travaux', 'parasites',             30),
    ('diagnostics-avant-travaux', 'dechets-pemd',          40),

    -- Pack 7 : bureau études
    ('bureau-etudes', 'rt2012',    10),
    ('bureau-etudes', 'rt2020',    20),
    ('bureau-etudes', 'thermique', 30),

    -- Pack 8 : bureau contrôle
    ('bureau-controle', 'vgp',         10),
    ('bureau-controle', 'controle-gaz',20)

) AS v(pack_slug, diag_slug, sort_order)
JOIN p  ON p.slug  = v.pack_slug
JOIN dt ON dt.slug = v.diag_slug
ON CONFLICT (pack_id, diagnostic_type_id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 6. DPE STANDALONE (vendu seul, prix tout compris)
--    Source : dump prod 2026-12-18 (dpe_price table)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS dpe_standalone_prices (
    id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    min_area_sqm  INTEGER     NOT NULL,
    max_area_sqm  INTEGER,                      -- NULL = pas de borne supérieure
    price_cents   INTEGER     NOT NULL,
    label         VARCHAR(100) NOT NULL,
    is_active     BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO dpe_standalone_prices (min_area_sqm, max_area_sqm, price_cents, label, is_active) VALUES
    (  0,  60, 17000, 'Jusqu''à 60 m²',     TRUE),
    ( 61, 110, 20000, 'De 61 à 110 m²',     TRUE),
    (111, 180, 23000, 'De 111 à 180 m²',    TRUE);

-- ---------------------------------------------------------------------------
-- 7. ASSAINISSEMENT STANDALONE (vendu seul, prix tout compris)
--    Source : dump prod 2026-12-18 (assainissement_price table)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS assainissement_standalone_prices (
    id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    property_alias   VARCHAR(20) NOT NULL,       -- appartement|maison
    min_area_sqm     INTEGER     NOT NULL DEFAULT 0,
    max_area_sqm     INTEGER,
    price_cents      INTEGER     NOT NULL,
    label            VARCHAR(100) NOT NULL,
    is_active        BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO assainissement_standalone_prices (property_alias, min_area_sqm, max_area_sqm, price_cents, label, is_active) VALUES
    ('appartement',   0, NULL, 21000, 'Appartement — tout compris',     TRUE),
    ('maison',        0,  150, 25000, 'Maison jusqu''à 150 m²',         TRUE);

-- ---------------------------------------------------------------------------
-- 8. ALGORITHME DE REMISE PACK (settings)
--    Règles : 5+ items → 10%, 6+ → 15%, 7+ → 20%
--    Frais de déplacement : 60 € si ≤ 3 items
--    Assainissement (code ASS) exclu du sous-total packable
-- ---------------------------------------------------------------------------
INSERT INTO settings (key, value, description, is_public) VALUES
    ('pricing.pack.travel_fee_cents',       '6000', 'Frais de déplacement en centimes (si ≤ 3 diagnostics)',      FALSE),
    ('pricing.pack.travel_fee_max_items',   '3',    'Nb max de diagnostics déclenchant les frais de déplacement', FALSE),
    ('pricing.pack.tier1_min_items',        '5',    'Palier 1 : nb minimum de diagnostics packables',             FALSE),
    ('pricing.pack.tier1_rate_pct',         '10',   'Palier 1 : taux de remise (%)',                               FALSE),
    ('pricing.pack.tier2_min_items',        '6',    'Palier 2 : nb minimum de diagnostics packables',             FALSE),
    ('pricing.pack.tier2_rate_pct',         '15',   'Palier 2 : taux de remise (%)',                               FALSE),
    ('pricing.pack.tier3_min_items',        '7',    'Palier 3 : nb minimum de diagnostics packables',             FALSE),
    ('pricing.pack.tier3_rate_pct',         '20',   'Palier 3 : taux de remise (%)',                               FALSE),
    ('pricing.pack.excluded_codes',         'ASS',  'Codes diagnostics exclus du sous-total packable (CSV)',       FALSE)
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 9. DATES DE CONSTRUCTION (références tunnel)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS construction_dates (
    id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    code             VARCHAR(10) UNIQUE NOT NULL,
    label            VARCHAR(100) NOT NULL,
    built_before_year INTEGER,   -- NULL = pas de borne sup (ex : AP97 inclut tous les bâtiments récents)
    built_from_year   INTEGER    -- NULL = pas de borne inf
);

INSERT INTO construction_dates (code, label, built_before_year, built_from_year) VALUES
    ('AV49', 'Avant 1949',     1949, NULL),
    ('AP49', '1949 à 1997',    1997, 1949),
    ('AP97', 'Après 1997',     NULL, 1997)
ON CONFLICT (code) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 10. RÈGLES TUNNEL (quels diagnostics s'appliquent selon le projet)
--     Remplace le contenu de diagnostic_rules (table créée vide en V10)
--     project_types : SALE | RENT   (vente | location)
--     property_types: APPARTEMENT | MAISON | COMMERCIAL
--     build_year_max/min : borne de l'année de construction
--     rule_status : APPLICABLE (toujours) | TO_CONFIRM (selon infos client)
-- ---------------------------------------------------------------------------
DELETE FROM diagnostic_rules WHERE is_active = TRUE;  -- repart de zéro si re-run

INSERT INTO diagnostic_rules
    (diagnostic_slug, project_types, property_types, build_year_max, build_year_min,
     rule_status, explanation, is_active, display_order)
VALUES
-- DPE — universel
('dpe',         '["SALE","RENT"]', '["APPARTEMENT","MAISON","COMMERCIAL"]', NULL, NULL,
 'APPLICABLE', 'Obligatoire pour toute vente ou location, tous biens.', TRUE, 10),

-- ERP — universel
('erp',         '["SALE","RENT"]', '["APPARTEMENT","MAISON","COMMERCIAL"]', NULL, NULL,
 'APPLICABLE', 'Obligatoire pour toute vente ou location, tous biens.', TRUE, 20),

-- CREP (plomb) — avant 1949, habitation uniquement
('plomb',       '["SALE","RENT"]', '["APPARTEMENT","MAISON"]', 1948, NULL,
 'APPLICABLE', 'Obligatoire si permis de construire antérieur au 1er janvier 1949.', TRUE, 30),

-- AAV (amiante vente) — avant 1997, vente habitation
('amiante',     '["SALE"]',        '["APPARTEMENT","MAISON"]', 1996, NULL,
 'APPLICABLE', 'Obligatoire à la vente si permis de construire avant le 1er juillet 1997.', TRUE, 40),

-- DAPP (amiante location) — avant 1997, location habitation
('amiante-parties-privatives', '["RENT"]', '["APPARTEMENT","MAISON"]', 1996, NULL,
 'APPLICABLE', 'Obligatoire à la location si permis de construire avant le 1er juillet 1997.', TRUE, 45),

-- DTA — avant 1997, commerce
('dta',         '["SALE","RENT"]', '["COMMERCIAL"]', 1996, NULL,
 'APPLICABLE', 'Obligatoire pour les locaux commerciaux construits avant le 1er juillet 1997.', TRUE, 50),

-- BOUTIN — location, habitation
('loi-boutin',  '["RENT"]',        '["APPARTEMENT","MAISON"]', NULL, NULL,
 'APPLICABLE', 'Obligatoire à la location d''une habitation, tous biens.', TRUE, 60),

-- CARREZ — vente, copropriété (tous types)
('loi-carrez',  '["SALE"]',        '["APPARTEMENT","MAISON","COMMERCIAL"]', NULL, NULL,
 'TO_CONFIRM', 'Obligatoire à la vente si le bien est en copropriété.', TRUE, 70),

-- GAZ — si installation gaz > 15 ans
('gaz',         '["SALE","RENT"]', '["APPARTEMENT","MAISON"]', NULL, NULL,
 'TO_CONFIRM', 'Obligatoire si présence d''une installation gaz de plus de 15 ans.', TRUE, 80),

-- ELEC — si installation électrique > 15 ans
('electricite', '["SALE","RENT"]', '["APPARTEMENT","MAISON"]', NULL, NULL,
 'TO_CONFIRM', 'Obligatoire si présence d''une installation électrique de plus de 15 ans.', TRUE, 90),

-- TERM (termites) — zones à risque
('termites',    '["SALE","RENT"]', '["APPARTEMENT","MAISON","COMMERCIAL"]', NULL, NULL,
 'TO_CONFIRM', 'Obligatoire dans les communes soumises à arrêté préfectoral termites.', TRUE, 100),

-- ASS (assainissement) — sur demande notaire / arrêté local
('assainissement-non-collectif', '["SALE","RENT"]', '["APPARTEMENT","MAISON","COMMERCIAL"]', NULL, NULL,
 'TO_CONFIRM', 'Peut être exigé par le notaire ou la collectivité locale.', TRUE, 110),

-- MER (mérules) — zones à risque
('merules',     '["SALE","RENT"]', '["APPARTEMENT","MAISON","COMMERCIAL"]', NULL, NULL,
 'TO_CONFIRM', 'Peut être demandé par le notaire dans les zones à risque mérules.', TRUE, 120),

-- PARA (état parasitaire) — zones à risque
('parasites',   '["SALE","RENT"]', '["APPARTEMENT","MAISON","COMMERCIAL"]', NULL, NULL,
 'TO_CONFIRM', 'Peut être demandé par le notaire ou l''acquéreur.', TRUE, 130),

-- AMIANTE AVANT TRAVAUX
('amiante-avant-travaux', '["SALE","RENT"]', '["APPARTEMENT","MAISON","COMMERCIAL"]', 1996, NULL,
 'TO_CONFIRM', 'Obligatoire avant tout chantier de rénovation ou démolition (bâtiments avant 1997).', TRUE, 140);

-- =============================================================================
-- FIN MIGRATION V17
-- =============================================================================
