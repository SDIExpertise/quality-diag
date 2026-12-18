-- Sprint 1 — QuoteSession : contexte de devis sans compte client, identifié par token opaque

CREATE TABLE quote_sessions (
    id                 UUID PRIMARY KEY,
    public_token_hash  VARCHAR(64) NOT NULL UNIQUE,  -- SHA-256 hex du token opaque
    project_type       VARCHAR(20) NOT NULL,
    commune_id         UUID REFERENCES communes(id),
    postal_code        VARCHAR(10),
    status             VARCHAR(20) NOT NULL DEFAULT 'IN_PROGRESS',
    current_step       VARCHAR(40) NOT NULL DEFAULT 'PROPERTY_TYPE',
    source             VARCHAR(50),
    campaign_data      JSONB,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at         TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_quote_sessions_token_hash ON quote_sessions(public_token_hash);
CREATE INDEX idx_quote_sessions_expires ON quote_sessions(expires_at);
CREATE INDEX idx_quote_sessions_status ON quote_sessions(status);
