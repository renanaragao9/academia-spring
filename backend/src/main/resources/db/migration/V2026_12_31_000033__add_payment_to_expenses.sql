ALTER TABLE expenses
    ADD COLUMN date_payment date,
    ADD COLUMN amount_paid numeric(10,2);
