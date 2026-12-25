-- Enable Row Level Security on all tables with NO public policies.
-- Supabase's auto-generated PostgREST API (anon/authenticated roles) cannot read or write any table.
-- Spring Boot connects with the privileged database role and enforces RBAC in application code.
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE sadhana_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE sadhana_entry_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE login_attempts ENABLE ROW LEVEL SECURITY;
