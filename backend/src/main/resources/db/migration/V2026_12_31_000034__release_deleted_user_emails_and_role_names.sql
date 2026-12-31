ALTER TABLE users DROP CONSTRAINT users_company_id_email_key;

CREATE UNIQUE INDEX users_company_id_email_key ON users (company_id, lower(email)) WHERE deleted_at IS NULL;

ALTER TABLE roles DROP CONSTRAINT roles_company_id_name_key;

CREATE UNIQUE INDEX roles_company_id_name_key ON roles (company_id, name) WHERE deleted_at IS NULL;
