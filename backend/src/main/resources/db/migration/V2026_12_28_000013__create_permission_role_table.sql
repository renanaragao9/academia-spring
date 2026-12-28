CREATE TABLE permission_role (
    permission_id bigint NOT NULL,
    role_id bigint NOT NULL
);

ALTER TABLE ONLY permission_role
    ADD CONSTRAINT permission_role_pkey PRIMARY KEY (permission_id, role_id);

ALTER TABLE ONLY permission_role
    ADD CONSTRAINT fk3vhflqw0lwbwn49xqoivrtugt FOREIGN KEY (role_id) REFERENCES roles(id);

ALTER TABLE ONLY permission_role
    ADD CONSTRAINT fk6mg4g9rc8u87l0yavf8kjut05 FOREIGN KEY (permission_id) REFERENCES permissions(id);
