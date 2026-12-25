-- Default local test accounts (password for all: Password123!)
-- BCrypt hash for 'Password123!'
INSERT INTO groups (id, name, description, active) VALUES
('11111111-1111-1111-1111-111111111111', 'Vrindavan Circle', 'Sunday morning Bhakti Vriksha group', TRUE),
('22222222-2222-2222-2222-222222222222', 'Mayapur Circle', 'Wednesday evening study circle', TRUE)
ON CONFLICT (name) DO NOTHING;

INSERT INTO users (id, email, password_hash, full_name, role, group_id, active) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'admin@bhakti.local', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5E8Q3rW1d1wN9q5z6K0w7Y8u5e6K2', 'Radha Admin', 'ADMIN', NULL, TRUE),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'leader@bhakti.local', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5E8Q3rW1d1wN9q5z6K0w7Y8u5e6K2', 'Govinda Leader', 'LEADER', '11111111-1111-1111-1111-111111111111', TRUE),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', 'member@bhakti.local', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5E8Q3rW1d1wN9q5z6K0w7Y8u5e6K2', 'Arjuna Member', 'MEMBER', '11111111-1111-1111-1111-111111111111', TRUE)
ON CONFLICT (email) DO NOTHING;

UPDATE groups SET leader_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2'
WHERE id = '11111111-1111-1111-1111-111111111111';

INSERT INTO activities (code, name, unit, scoring_type, scoring_config, max_points, active, display_order) VALUES
('CHANTING', 'Japa Chanting Rounds', 'rounds', 'PER_UNIT', '{"pointsPerUnit": 2.5}', 40.00, TRUE, 1),
('READING', 'Scripture Reading', 'minutes', 'PER_UNIT', '{"pointsPerUnit": 0.5}', 20.00, TRUE, 2),
('HEARING', 'Spiritual Hearing', 'minutes', 'PER_UNIT', '{"pointsPerUnit": 0.5}', 20.00, TRUE, 3),
('WAKE_UP', 'Early Wake-up Time', 'time', 'TIME_BEFORE', '{"cutoffTime": "05:30", "points": 15}', 15.00, TRUE, 4),
('MANGALA_ARATI', 'Mangala Arati Attended', 'yes/no', 'BOOLEAN', '{"points": 5}', 5.00, TRUE, 5)
ON CONFLICT (code) DO NOTHING;
