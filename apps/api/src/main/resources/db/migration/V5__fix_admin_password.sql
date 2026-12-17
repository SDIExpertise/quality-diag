-- Corrige le hash BCrypt du compte admin (V3 contenait un hash invalide)
UPDATE users
SET password_hash = '$2b$10$sUr9vqM3ag2tn6.Uf0pBNuSZbpVCWkl9BxZe/hBLRl/5FPnczTU8O'
WHERE email = 'marketing@sdiexpertise.com';
