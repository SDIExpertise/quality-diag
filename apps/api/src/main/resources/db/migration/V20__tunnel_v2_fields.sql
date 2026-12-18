-- V20 — Tunnel v2 : sélection de pack, mode de paiement, adresse complète

ALTER TABLE quote_sessions
    ADD COLUMN IF NOT EXISTS selected_pack_slug VARCHAR(100),
    ADD COLUMN IF NOT EXISTS payment_mode       VARCHAR(20) DEFAULT 'MANUAL',
    ADD COLUMN IF NOT EXISTS full_address       TEXT;

ALTER TABLE quote_sessions
    ADD CONSTRAINT chk_payment_mode
    CHECK (payment_mode IN ('MANUAL', 'ONLINE'));

-- Prix fixe optionnel par pack (NULL = tiers de remise standard)
ALTER TABLE packs
    ADD COLUMN IF NOT EXISTS pack_price_cents INTEGER;
