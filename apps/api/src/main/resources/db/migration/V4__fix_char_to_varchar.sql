-- Hibernate attend VARCHAR mais la V1 déclarait CHAR(2) pour les colonnes country.
-- PostgreSQL stocke CHAR(n) en bpchar, incompatible avec la validation Hibernate.
ALTER TABLE customers ALTER COLUMN country TYPE VARCHAR(2) USING country::VARCHAR(2);
ALTER TABLE properties ALTER COLUMN country TYPE VARCHAR(2) USING country::VARCHAR(2);
