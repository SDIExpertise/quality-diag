-- =============================================================================
-- Seed : compte administrateur par défaut (dev / première installation)
-- Email    : marketing@sdiexpertise.com
-- Password : Admin1234!
-- =============================================================================
INSERT INTO users (id, email, password_hash, first_name, last_name, role_id, is_active, created_at, updated_at)
SELECT
    gen_random_uuid(),
    'marketing@sdiexpertise.com',
    '$2b$10$mpH0xWxXDEC3cHyVkM3MsOaa6P9fYuvqaNMLypOJg4krWIk7rq8UK',
    'Admin',
    'Quality',
    r.id,
    true,
    NOW(),
    NOW()
FROM roles r
WHERE r.name = 'SUPER_ADMIN'
ON CONFLICT (email) DO NOTHING;
