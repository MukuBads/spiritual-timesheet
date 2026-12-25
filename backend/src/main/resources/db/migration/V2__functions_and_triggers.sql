-- Logic sits in the database so that derived total_points on sadhana_entries can never
-- drift out of sync with sadhana_entry_items even under concurrent updates or direct SQL edits.
CREATE OR REPLACE FUNCTION recalculate_entry_total()
RETURNS TRIGGER AS $$
DECLARE
    v_entry_id UUID;
BEGIN
    v_entry_id := COALESCE(NEW.entry_id, OLD.entry_id);
    UPDATE sadhana_entries
    SET total_points = COALESCE((
            SELECT SUM(points_awarded)
            FROM sadhana_entry_items
            WHERE entry_id = v_entry_id
        ), 0),
        updated_at = NOW()
    WHERE id = v_entry_id;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_recalculate_entry_total
AFTER INSERT OR UPDATE OR DELETE ON sadhana_entry_items
FOR EACH ROW EXECUTE FUNCTION recalculate_entry_total();

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_groups_updated_at BEFORE UPDATE ON groups FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_activities_updated_at BEFORE UPDATE ON activities FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_entries_updated_at BEFORE UPDATE ON sadhana_entries FOR EACH ROW EXECUTE FUNCTION set_updated_at();
