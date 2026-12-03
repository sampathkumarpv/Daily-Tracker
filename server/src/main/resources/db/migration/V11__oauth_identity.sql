-- V11: Sign in with Google / Zoho.
-- The owner may now be created through a provider, so there is no password to store.
ALTER TABLE "AppUser" ALTER COLUMN "passwordHash" DROP NOT NULL;

-- The provider's stable subject id, not the email: emails can change, these cannot.
ALTER TABLE "AppUser" ADD COLUMN "googleSubject" VARCHAR(255) UNIQUE;
ALTER TABLE "AppUser" ADD COLUMN "zohoSubject"   VARCHAR(255) UNIQUE;
