-- V15 — Ajout du champ category sur la table articles
ALTER TABLE articles ADD COLUMN IF NOT EXISTS category VARCHAR(50);
CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category) WHERE category IS NOT NULL;
