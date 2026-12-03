-- V10: Login for the single owner of this database.
-- The app stays single-user (one DB per user), so there is exactly one row here.
-- Existing data tables are untouched: they already belong to the owner.
CREATE TABLE "AppUser" (
    id              BIGSERIAL PRIMARY KEY,
    email           VARCHAR(255) NOT NULL UNIQUE,
    "passwordHash"  VARCHAR(100) NOT NULL,   -- BCrypt hash, never the raw password
    "displayName"   VARCHAR(100) NOT NULL,
    "createdAt"     BIGINT NOT NULL          -- milliseconds
);
