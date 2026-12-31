ALTER TABLE monthly_fees ADD COLUMN due_date DATE;
UPDATE monthly_fees SET due_date = end_date;
ALTER TABLE monthly_fees ALTER COLUMN due_date SET NOT NULL;
