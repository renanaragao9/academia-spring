ALTER TABLE companies ADD COLUMN onboarding_finished_at timestamp(6) without time zone;

UPDATE companies SET onboarding_finished_at = now();
