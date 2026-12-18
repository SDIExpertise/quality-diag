-- Sprint 1 — Référentiel géographique Île-de-France
-- Tables : regions, departments, communes, coverage_zones, coverage_zone_communes
-- Seed  : 1 région (IDF) + 8 départements (75, 77, 78, 91, 92, 93, 94, 95)

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE regions (
    id          UUID PRIMARY KEY,
    code        VARCHAR(10) NOT NULL UNIQUE,
    name        VARCHAR(100) NOT NULL,
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE departments (
    id          UUID PRIMARY KEY,
    region_id   UUID NOT NULL REFERENCES regions(id),
    code        VARCHAR(5) NOT NULL UNIQUE,
    name        VARCHAR(100) NOT NULL,
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_departments_region ON departments(region_id);

CREATE TABLE communes (
    id               UUID PRIMARY KEY,
    department_id    UUID NOT NULL REFERENCES departments(id),
    insee_code       VARCHAR(5) NOT NULL UNIQUE,
    name             VARCHAR(255) NOT NULL,
    name_normalized  VARCHAR(255) NOT NULL,
    postal_codes     TEXT[] NOT NULL,
    latitude         NUMERIC(10,7),
    longitude        NUMERIC(10,7),
    is_active        BOOLEAN NOT NULL DEFAULT TRUE,
    coverage_status  VARCHAR(20) NOT NULL DEFAULT 'COVERED',
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_communes_department ON communes(department_id);
CREATE INDEX idx_communes_name_norm_trgm ON communes USING gin (name_normalized gin_trgm_ops);
CREATE INDEX idx_communes_postal_codes ON communes USING gin (postal_codes);

CREATE TABLE coverage_zones (
    id             UUID PRIMARY KEY,
    name           VARCHAR(100) NOT NULL,
    department_id  UUID REFERENCES departments(id),
    is_active      BOOLEAN NOT NULL DEFAULT TRUE,
    priority       INTEGER NOT NULL DEFAULT 0,
    notes          TEXT,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_coverage_zones_department ON coverage_zones(department_id);

CREATE TABLE coverage_zone_communes (
    id                UUID PRIMARY KEY,
    coverage_zone_id  UUID NOT NULL REFERENCES coverage_zones(id) ON DELETE CASCADE,
    commune_id        UUID NOT NULL REFERENCES communes(id) ON DELETE CASCADE,
    is_covered        BOOLEAN NOT NULL DEFAULT TRUE,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (coverage_zone_id, commune_id)
);

CREATE INDEX idx_czc_commune ON coverage_zone_communes(commune_id);

-- Seed région Île-de-France
INSERT INTO regions (id, code, name) VALUES
  ('11111111-0000-0000-0000-000000000011', '11', 'Île-de-France');

-- Seed 8 départements IDF
INSERT INTO departments (id, region_id, code, name) VALUES
  ('11111111-0000-0000-0000-000000000075', '11111111-0000-0000-0000-000000000011', '75', 'Paris'),
  ('11111111-0000-0000-0000-000000000077', '11111111-0000-0000-0000-000000000011', '77', 'Seine-et-Marne'),
  ('11111111-0000-0000-0000-000000000078', '11111111-0000-0000-0000-000000000011', '78', 'Yvelines'),
  ('11111111-0000-0000-0000-000000000091', '11111111-0000-0000-0000-000000000011', '91', 'Essonne'),
  ('11111111-0000-0000-0000-000000000092', '11111111-0000-0000-0000-000000000011', '92', 'Hauts-de-Seine'),
  ('11111111-0000-0000-0000-000000000093', '11111111-0000-0000-0000-000000000011', '93', 'Seine-Saint-Denis'),
  ('11111111-0000-0000-0000-000000000094', '11111111-0000-0000-0000-000000000011', '94', 'Val-de-Marne'),
  ('11111111-0000-0000-0000-000000000095', '11111111-0000-0000-0000-000000000011', '95', 'Val-d''Oise');
