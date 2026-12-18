-- ─────────────────────────────────────────────────────────────────
-- Sprint 4 — Moteur de réservation
-- ─────────────────────────────────────────────────────────────────

-- Diagnostiqueurs (pool Quality'Diag)
CREATE TABLE diagnosticians (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name        VARCHAR(100) NOT NULL,
    email            VARCHAR(100),
    phone            VARCHAR(20),
    is_active        BOOLEAN NOT NULL DEFAULT TRUE,
    certifications   JSONB NOT NULL DEFAULT '[]',  -- slug list
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Règles de disponibilité hebdomadaire (récurrence)
CREATE TABLE availability_rules (
    id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    diagnostician_id       UUID NOT NULL REFERENCES diagnosticians(id) ON DELETE CASCADE,
    day_of_week            INT NOT NULL,          -- 1=lundi … 7=dimanche (ISO)
    start_time             TIME NOT NULL,
    end_time               TIME NOT NULL,
    slot_duration_minutes  INT NOT NULL DEFAULT 120,
    is_active              BOOLEAN NOT NULL DEFAULT TRUE
);

-- Jours/créneaux bloqués (congés, indispos)
CREATE TABLE blocked_slots (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    diagnostician_id UUID NOT NULL REFERENCES diagnosticians(id) ON DELETE CASCADE,
    blocked_date     DATE NOT NULL,
    start_time       TIME,          -- NULL = journée entière
    end_time         TIME,
    reason           VARCHAR(100)
);
CREATE INDEX idx_blocked_slots_date ON blocked_slots(diagnostician_id, blocked_date);

-- Verrous temporaires (10 min TTL, Postgres - pas de Redis)
CREATE TABLE booking_holds (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quote_session_id UUID NOT NULL REFERENCES quote_sessions(id) ON DELETE CASCADE,
    diagnostician_id UUID NOT NULL REFERENCES diagnosticians(id),
    slot_date        DATE NOT NULL,
    slot_start       TIME NOT NULL,
    slot_end         TIME NOT NULL,
    expires_at       TIMESTAMPTZ NOT NULL,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_booking_holds_expires ON booking_holds(expires_at);
-- Note: pas de WHERE expires_at > NOW() — PostgreSQL rejette (NOW() est STABLE, pas IMMUTABLE).
-- Les requêtes "holds actifs" filtrent côté SQL et utilisent cet index + idx_booking_holds_expires.
CREATE INDEX idx_booking_holds_slot ON booking_holds(diagnostician_id, slot_date, slot_start);

-- Réservations confirmées
CREATE TABLE bookings (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference            VARCHAR(20) NOT NULL UNIQUE,     -- QD-2026-XXXXXX
    quote_session_id     UUID REFERENCES quote_sessions(id),
    diagnostician_id     UUID REFERENCES diagnosticians(id),
    slot_date            DATE NOT NULL,
    slot_start           TIME NOT NULL,
    slot_end             TIME NOT NULL,
    status               VARCHAR(20) NOT NULL DEFAULT 'CONFIRMED',
    snapshot_diagnostics JSONB,
    snapshot_customer    JSONB,
    snapshot_property    JSONB,
    total_eur_cents      INT,
    confirmed_at         TIMESTAMPTZ,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_bookings_reference ON bookings(reference);
CREATE INDEX idx_bookings_slot ON bookings(diagnostician_id, slot_date);
