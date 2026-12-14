-- Adds the admin-editable, user-visible service status text.
-- Safe and repeatable: existing service records are preserved.
ALTER TABLE services ADD COLUMN IF NOT EXISTS service_status_text TEXT DEFAULT '';
