-- NSS Connect - optional seed data for a MySQL database (run after schema.sql).
-- User accounts are NOT created here: password hashes must come from the application.
-- Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ chars) on the first production start to create the super admin.
-- In the dev profile (H2) demo data is created automatically by DevDataSeeder.

USE nss_connect;

INSERT INTO departments (name, code) VALUES
('Computer Engineering', 'COMP'),
('Information Technology', 'IT'),
('Electronics and Telecommunication', 'ENTC'),
('Mechanical Engineering', 'MECH'),
('Civil Engineering', 'CIVIL');

INSERT INTO settings (config_key, config_value, description) VALUES
('NSS_UNIT_CODE', 'NSS-MH-09-UNI-42', 'Institutional compliance registration code.'),
('MIN_HOURS_FOR_CERTIFICATE', '120.00', 'Service hours needed for state merit certificates.'),
('QR_VALIDATION_WINDOW_MINUTES', '15', 'Minutes after start time before a check-in counts as LATE.');

INSERT INTO certificate_templates (name, is_active, layout) VALUES
('Default participation certificate', TRUE, 'default');
