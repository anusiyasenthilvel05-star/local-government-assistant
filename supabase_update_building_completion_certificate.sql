-- Updates the existing Building Completion Certificate service only.
-- Safe to rerun: this does not insert, delete, or duplicate service records.

ALTER TABLE services ADD COLUMN IF NOT EXISTS service_status_text TEXT DEFAULT '';
ALTER TABLE services ADD COLUMN IF NOT EXISTS navigation_steps TEXT DEFAULT '';
ALTER TABLE services ADD COLUMN IF NOT EXISTS navigation_steps_ta TEXT DEFAULT '';
ALTER TABLE services ADD COLUMN IF NOT EXISTS direct_service_url TEXT DEFAULT '';
ALTER TABLE services ADD COLUMN IF NOT EXISTS application_instructions TEXT DEFAULT '';
ALTER TABLE services ADD COLUMN IF NOT EXISTS application_instructions_ta TEXT DEFAULT '';
ALTER TABLE services ADD COLUMN IF NOT EXISTS navigation_verification_status TEXT DEFAULT 'needs_verification';
ALTER TABLE services ADD COLUMN IF NOT EXISTS navigation_last_verified_at TEXT DEFAULT '';

UPDATE services
SET
    eligibility = 'Building owner, registered developer, power of attorney holder, person having a legal interest in the property, building completed according to the approved plan, applicable construction-stage inspections completed.',
    required_documents = 'Completed building report (Form 5), Form 6, Form 7, Form 8, approved building plan, planning permission letter, building permit issued by the local body, as-built building drawings, structural stability certificate, structural engineer''s certificate, plinth inspection certificate, last-storey inspection certificate, applicable fire safety certificate, applicable lift inspector certificate, professional''s licence copy, applicable fee payment receipt.',
    application_url = 'https://onlineppa.tn.gov.in/',
    official_website = 'https://onlineppa.tn.gov.in/',
    status = 'active',
    service_status_text = 'Apply Online',
    application_instructions = '1. Open the official website: https://onlineppa.tn.gov.in/\n2. Click Building Plan Application on the home page.\n3. Log in using your registered applicant credentials.\n4. Open the relevant building application and locate Completion Certificate.\n5. Select the completion-certificate option, upload the required documents and submit the application.',
    application_instructions_ta = '1. அதிகாரப்பூர்வ இணையதளமான https://onlineppa.tn.gov.in/ ஐத் திறக்கவும்.\n2. முகப்புப் பக்கத்தில் Building Plan Application என்பதைத் தேர்ந்தெடுக்கவும்.\n3. பதிவு செய்யப்பட்ட விண்ணப்பதாரர் கணக்கைப் பயன்படுத்தி உள்நுழையவும்.\n4. தொடர்புடைய கட்டிட விண்ணப்பத்தைத் திறந்து Completion Certificate என்பதைத் தேடவும்.\n5. தேவையான ஆவணங்களைப் பதிவேற்றி விண்ணப்பத்தைச் சமர்ப்பிக்கவும்.',
    navigation_steps = '1. Open the official website: https://onlineppa.tn.gov.in/\n2. Click Building Plan Application on the home page.\n3. Log in using your registered applicant credentials.\n4. Open the relevant building application and locate Completion Certificate.\n5. Select the completion-certificate option, upload the required documents and submit the application.',
    navigation_steps_ta = '1. அதிகாரப்பூர்வ இணையதளமான https://onlineppa.tn.gov.in/ ஐத் திறக்கவும்.\n2. முகப்புப் பக்கத்தில் Building Plan Application என்பதைத் தேர்ந்தெடுக்கவும்.\n3. பதிவு செய்யப்பட்ட விண்ணப்பதாரர் கணக்கைப் பயன்படுத்தி உள்நுழையவும்.\n4. தொடர்புடைய கட்டிட விண்ணப்பத்தைத் திறந்து Completion Certificate என்பதைத் தேடவும்.\n5. தேவையான ஆவணங்களைப் பதிவேற்றி விண்ணப்பத்தைச் சமர்ப்பிக்கவும்.',
    direct_service_url = '',
    navigation_verification_status = 'partially_verified',
    updated_at = to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
WHERE id = 'building-construction-building-completion-certificate';
