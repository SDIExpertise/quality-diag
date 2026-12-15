CREATE TABLE dossier_access_tokens (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    token           UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    intervention_id UUID NOT NULL REFERENCES interventions(id) ON DELETE CASCADE,
    expires_at      TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '90 days'),
    revoked_at      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dossier_tokens_token ON dossier_access_tokens(token);
CREATE INDEX idx_dossier_tokens_intervention ON dossier_access_tokens(intervention_id);
