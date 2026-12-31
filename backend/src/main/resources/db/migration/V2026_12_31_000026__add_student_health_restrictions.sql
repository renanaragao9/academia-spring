ALTER TABLE students ADD COLUMN health_restrictions TEXT;

INSERT INTO permissions (created_at, updated_at, code, name, "group")
SELECT now(), now(), code, code, 'student-health'
FROM (VALUES ('student-health.view'), ('student-health.create'), ('student-health.update'), ('student-health.delete')) AS added (code)
WHERE NOT EXISTS (SELECT 1 FROM permissions WHERE permissions.code = added.code);

INSERT INTO permission_role (permission_id, role_id)
SELECT DISTINCT added.id, granted.role_id
FROM permissions added
JOIN (
    SELECT permission_role.role_id, 'student-health.view' AS code
    FROM permission_role
    JOIN permissions ON permissions.id = permission_role.permission_id
    WHERE permissions.code IN ('roles.update', 'training-sheets.create')
    UNION
    SELECT permission_role.role_id, 'student-health.update' AS code
    FROM permission_role
    JOIN permissions ON permissions.id = permission_role.permission_id
    WHERE permissions.code = 'roles.update'
) AS granted ON granted.code = added.code
ON CONFLICT DO NOTHING;
