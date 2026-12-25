CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL UNIQUE,
    description TEXT,
    leader_id UUID,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('MEMBER', 'LEADER', 'ADMIN')),
    group_id UUID REFERENCES groups(id) ON DELETE SET NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE groups
    ADD CONSTRAINT fk_groups_leader FOREIGN KEY (leader_id) REFERENCES users(id) ON DELETE SET NULL;

CREATE TABLE activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    unit VARCHAR(40) NOT NULL,
    scoring_type VARCHAR(20) NOT NULL CHECK (scoring_type IN ('PER_UNIT', 'BOOLEAN', 'TIME_BEFORE', 'TIERED')),
    scoring_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    max_points NUMERIC(6,2) NOT NULL CHECK (max_points >= 0),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE sadhana_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    entry_date DATE NOT NULL,
    total_points NUMERIC(8,2) NOT NULL DEFAULT 0 CHECK (total_points >= 0),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_sadhana_user_date UNIQUE (user_id, entry_date)
);

CREATE TABLE sadhana_entry_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entry_id UUID NOT NULL REFERENCES sadhana_entries(id) ON DELETE CASCADE,
    activity_id UUID NOT NULL REFERENCES activities(id) ON DELETE RESTRICT,
    numeric_value NUMERIC(8,2) CHECK (numeric_value IS NULL OR numeric_value >= 0),
    boolean_value BOOLEAN,
    time_value TIME,
    points_awarded NUMERIC(6,2) NOT NULL DEFAULT 0 CHECK (points_awarded >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_entry_activity UNIQUE (entry_id, activity_id)
);

CREATE TABLE login_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL,
    ip_address VARCHAR(64) NOT NULL,
    succeeded BOOLEAN NOT NULL,
    attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes aligned with core queries
CREATE INDEX idx_entries_user_date ON sadhana_entries (user_id, entry_date DESC);
CREATE INDEX idx_entries_date ON sadhana_entries (entry_date);
CREATE INDEX idx_entry_items_entry ON sadhana_entry_items (entry_id);
CREATE INDEX idx_users_group_active ON users (group_id, active);
CREATE INDEX idx_login_attempts_lookup ON login_attempts (email, attempted_at DESC);
