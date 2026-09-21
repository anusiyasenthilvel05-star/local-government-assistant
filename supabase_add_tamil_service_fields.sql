-- Optional bilingual service content fields.
-- Safe to run on the existing Supabase database: no rows are deleted or changed.
ALTER TABLE services ADD COLUMN IF NOT EXISTS name_en TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS name_ta TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS description_en TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS description_ta TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS category_en TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS category_ta TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS department_en TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS department_ta TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS eligibility_en TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS eligibility_ta TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS required_documents_en TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS required_documents_ta TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS application_steps_en TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS application_steps_ta TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS processing_time_en TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS processing_time_ta TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS fee_en TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS fee_ta TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS status_en TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS status_ta TEXT;

-- Preserve the current English values as the explicit English source.
UPDATE services SET
  name_en = COALESCE(name_en, name),
  description_en = COALESCE(description_en, description),
  category_en = COALESCE(category_en, category),
  department_en = COALESCE(department_en, department),
  eligibility_en = COALESCE(eligibility_en, eligibility),
  required_documents_en = COALESCE(required_documents_en, required_documents),
  application_steps_en = COALESCE(application_steps_en, application_steps),
  processing_time_en = COALESCE(processing_time_en, processing_time),
  fee_en = COALESCE(fee_en, fee),
  status_en = COALESCE(status_en, status)
WHERE name_en IS NULL OR description_en IS NULL OR category_en IS NULL OR department_en IS NULL
   OR eligibility_en IS NULL OR required_documents_en IS NULL OR application_steps_en IS NULL
   OR processing_time_en IS NULL OR fee_en IS NULL OR status_en IS NULL;
