-- Updates existing building-related services only.
-- Safe to rerun: no service rows are inserted, deleted, or duplicated.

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
    eligibility = 'Landowner, authorised power of attorney holder, eligible leaseholder with development rights, registered developer or authorised applicant, proposed construction complying with applicable building regulations, required planning approval or permission as applicable.',
    required_documents = 'Land ownership documents, patta copy, encumbrance certificate, approved building plan, site plan, location plan, road width sketch, survey documents (FMB), planning permission letter where applicable, applicant identity and address proof, power of attorney document where applicable, applicable fee payment receipt.',
    application_url = 'https://onlineppa.tn.gov.in/',
    official_website = 'https://onlineppa.tn.gov.in/',
    status = 'active',
    service_status_text = 'Apply Online',
    application_instructions = '1. Open https://onlineppa.tn.gov.in/.\n2. Select Building Plan Application on the home page.\n3. Log in using your registered applicant account.\n4. Select the applicable building permission or building permit application.\n5. Enter the building details, upload the required documents and submit the application.',
    application_instructions_ta = '1. https://onlineppa.tn.gov.in/ என்ற அதிகாரப்பூர்வ இணையதளத்தைத் திறக்கவும்.\n2. முகப்புப் பக்கத்தில் Building Plan Application என்பதைத் தேர்ந்தெடுக்கவும்.\n3. பதிவு செய்யப்பட்ட விண்ணப்பதாரர் கணக்கில் உள்நுழையவும்.\n4. பொருத்தமான Building Permission / Building Permit விண்ணப்பத்தைத் தேர்ந்தெடுக்கவும்.\n5. கட்டிட விவரங்களை உள்ளிட்டு, தேவையான ஆவணங்களைப் பதிவேற்றி விண்ணப்பத்தைச் சமர்ப்பிக்கவும்.',
    navigation_steps = '1. Open https://onlineppa.tn.gov.in/.\n2. Select Building Plan Application on the home page.\n3. Log in using your registered applicant account.\n4. Select the applicable building permission or building permit application.\n5. Enter the building details, upload the required documents and submit the application.',
    navigation_steps_ta = '1. https://onlineppa.tn.gov.in/ என்ற அதிகாரப்பூர்வ இணையதளத்தைத் திறக்கவும்.\n2. முகப்புப் பக்கத்தில் Building Plan Application என்பதைத் தேர்ந்தெடுக்கவும்.\n3. பதிவு செய்யப்பட்ட விண்ணப்பதாரர் கணக்கில் உள்நுழையவும்.\n4. பொருத்தமான Building Permission / Building Permit விண்ணப்பத்தைத் தேர்ந்தெடுக்கவும்.\n5. கட்டிட விவரங்களை உள்ளிட்டு, தேவையான ஆவணங்களைப் பதிவேற்றி விண்ணப்பத்தைச் சமர்ப்பிக்கவும்.',
    direct_service_url = '',
    navigation_verification_status = 'partially_verified',
    updated_at = to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
WHERE id = 'building-construction-building-license';

UPDATE services
SET
    description = 'Applicants can submit building plan approval applications online, upload documents and pay the applicable fees. The competent authority reviews the application and issues approval if the requirements are satisfied.',
    eligibility = 'Landowner, authorised leaseholder with development rights, power of attorney holder, registered developer, proposed building complying with applicable planning and building regulations, registered architect or engineer involved where required.',
    required_documents = 'Building plan in DXF format, road width sketch, plot approval copy, land ownership documents, sale deed, encumbrance certificate, patta copy, adangal copy, legal opinion, FMB document, combined FMB document, Form A, Form B, Form C, A-Register, site plan, applicable NOC documents, structural stability certificate where required.',
    application_url = 'https://onlineppa.tn.gov.in/',
    official_website = 'https://onlineppa.tn.gov.in/',
    status = 'active',
    service_status_text = 'Apply Online',
    application_instructions = '1. Open the official website: https://onlineppa.tn.gov.in/.\n2. Click Building Plan Application on the home page.\n3. Log in using your registered applicant account.\n4. Select New Building Plan Application or the applicable building plan approval option.\n5. Enter the property and building details, upload the required documents and submit the application.',
    application_instructions_ta = '1. அதிகாரப்பூர்வ இணையதளமான https://onlineppa.tn.gov.in/ ஐத் திறக்கவும்.\n2. முகப்புப் பக்கத்தில் Building Plan Application என்பதைத் தேர்ந்தெடுக்கவும்.\n3. பதிவு செய்யப்பட்ட விண்ணப்பதாரர் கணக்கில் உள்நுழையவும்.\n4. New Building Plan Application அல்லது பொருத்தமான கட்டிட வரைபட அனுமதி விருப்பத்தைத் தேர்ந்தெடுக்கவும்.\n5. சொத்து மற்றும் கட்டிட விவரங்களை உள்ளிட்டு, தேவையான ஆவணங்களைப் பதிவேற்றி விண்ணப்பத்தைச் சமர்ப்பிக்கவும்.',
    navigation_steps = '1. Open the official website: https://onlineppa.tn.gov.in/.\n2. Click Building Plan Application on the home page.\n3. Log in using your registered applicant account.\n4. Select New Building Plan Application or the applicable building plan approval option.\n5. Enter the property and building details, upload the required documents and submit the application.',
    navigation_steps_ta = '1. அதிகாரப்பூர்வ இணையதளமான https://onlineppa.tn.gov.in/ ஐத் திறக்கவும்.\n2. முகப்புப் பக்கத்தில் Building Plan Application என்பதைத் தேர்ந்தெடுக்கவும்.\n3. பதிவு செய்யப்பட்ட விண்ணப்பதாரர் கணக்கில் உள்நுழையவும்.\n4. New Building Plan Application அல்லது பொருத்தமான கட்டிட வரைபட அனுமதி விருப்பத்தைத் தேர்ந்தெடுக்கவும்.\n5. சொத்து மற்றும் கட்டிட விவரங்களை உள்ளிட்டு, தேவையான ஆவணங்களைப் பதிவேற்றி விண்ணப்பத்தைச் சமர்ப்பிக்கவும்.',
    direct_service_url = '',
    navigation_verification_status = 'partially_verified',
    updated_at = to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
WHERE id = 'building-construction-building-plan-approval';

UPDATE services
SET
    description = 'Authorised Telecom Service Providers and Infrastructure Providers can submit a tower installation permission application through the relevant Right of Way portal.',
    eligibility = 'Authorised Telecom Service Providers, registered Infrastructure Providers, companies holding applicable Central Government telecommunications authorisation or licence, applicants with valid property access or owner consent, proposed tower installation complying with applicable safety and technical regulations.',
    required_documents = 'Telecommunications authorisation or licence, property ownership documents or landowner consent, exact tower location with latitude and longitude, site location plan, building or rooftop details, structural stability certificate, Central Government approval for radio transmission equipment where applicable, tower installation plan, project execution details, public safety and inconvenience mitigation plan. The exact checklist may vary depending on the type of tower and application.',
    application_url = 'https://row.tn.gov.in/',
    official_website = 'https://row.tn.gov.in/',
    status = 'active',
    service_status_text = 'Apply Online',
    application_instructions = '1. Open the official website: https://row.tn.gov.in/.\n2. Select the applicant or user login option.\n3. Register or log in using the authorised company account.\n4. Locate the application option for Ground-Based Tower / Rooftop Tower / Poles.\n5. Enter the proposed tower location and installation details, upload the required documents and submit the application.',
    application_instructions_ta = '1. அதிகாரப்பூர்வ இணையதளமான https://row.tn.gov.in/ ஐத் திறக்கவும்.\n2. விண்ணப்பதாரர் அல்லது பயனர் உள்நுழைவு விருப்பத்தைத் தேர்ந்தெடுக்கவும்.\n3. அங்கீகரிக்கப்பட்ட நிறுவனக் கணக்கைப் பயன்படுத்தி பதிவு செய்யவும் அல்லது உள்நுழையவும்.\n4. Ground-Based Tower / Rooftop Tower / Poles விண்ணப்ப விருப்பத்தைக் கண்டறியவும்.\n5. கோபுரம் அமைக்கப்படும் இடம் மற்றும் நிறுவல் விவரங்களை உள்ளிட்டு, தேவையான ஆவணங்களைப் பதிவேற்றி விண்ணப்பத்தைச் சமர்ப்பிக்கவும்.',
    navigation_steps = '1. Open the official website: https://row.tn.gov.in/.\n2. Select the applicant or user login option.\n3. Register or log in using the authorised company account.\n4. Locate the application option for Ground-Based Tower / Rooftop Tower / Poles.\n5. Enter the proposed tower location and installation details, upload the required documents and submit the application.',
    navigation_steps_ta = '1. அதிகாரப்பூர்வ இணையதளமான https://row.tn.gov.in/ ஐத் திறக்கவும்.\n2. விண்ணப்பதாரர் அல்லது பயனர் உள்நுழைவு விருப்பத்தைத் தேர்ந்தெடுக்கவும்.\n3. அங்கீகரிக்கப்பட்ட நிறுவனக் கணக்கைப் பயன்படுத்தி பதிவு செய்யவும் அல்லது உள்நுழையவும்.\n4. Ground-Based Tower / Rooftop Tower / Poles விண்ணப்ப விருப்பத்தைக் கண்டறியவும்.\n5. கோபுரம் அமைக்கப்படும் இடம் மற்றும் நிறுவல் விவரங்களை உள்ளிட்டு, தேவையான ஆவணங்களைப் பதிவேற்றி விண்ணப்பத்தைச் சமர்ப்பிக்கவும்.',
    direct_service_url = '',
    navigation_verification_status = 'partially_verified',
    updated_at = to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
WHERE id = 'building-construction-cell-tower-permission';

UPDATE services
SET
    description = 'The application can be submitted through Tamil Nadu Urban ePay. Applicants enter property and building details and upload the required demolition documents.',
    eligibility = 'Building owner, authorised property representative, power of attorney holder where applicable, applicant having valid legal rights over the property, building located within the jurisdiction of the concerned Urban Local Body.',
    required_documents = 'Sale deed, patta, encumbrance certificate (EC), demolition deed, plan showing the building proposed for demolition, property assessment details, building identification details, applicant contact details. The first five documents are specifically displayed in the online application upload checklist.',
    application_url = 'https://tnurbanepay.tn.gov.in/',
    official_website = 'https://tnurbanepay.tn.gov.in/',
    status = 'active',
    service_status_text = 'Apply Online',
    application_instructions = '1. Open the Tamil Nadu Urban ePay website: https://tnurbanepay.tn.gov.in/.\n2. Locate the Building Plan Approval service category.\n3. Select Permission for Demolition of Building.\n4. Enter the applicant information, property details, building details and reason for demolition.\n5. Upload the Sale Deed, Patta, EC, Demolition Deed and Demolition Plan, then submit the application.',
    application_instructions_ta = '1. தமிழ்நாடு நகர்ப்புற மின்னணு கட்டண இணையதளமான https://tnurbanepay.tn.gov.in/ ஐத் திறக்கவும்.\n2. Building Plan Approval சேவைப் பிரிவைக் கண்டறியவும்.\n3. Permission for Demolition of Building என்பதைத் தேர்ந்தெடுக்கவும்.\n4. விண்ணப்பதாரர் விவரங்கள், சொத்து விவரங்கள், கட்டிட விவரங்கள் மற்றும் இடிப்பு காரணத்தை உள்ளிடவும்.\n5. விற்பனைப் பத்திரம், பட்டா, வில்லங்கச் சான்றிதழ், இடிப்பு ஆவணம் மற்றும் இடிப்புத் திட்டத்தைப் பதிவேற்றி விண்ணப்பத்தைச் சமர்ப்பிக்கவும்.',
    navigation_steps = '1. Open the Tamil Nadu Urban ePay website: https://tnurbanepay.tn.gov.in/.\n2. Locate the Building Plan Approval service category.\n3. Select Permission for Demolition of Building.\n4. Enter the applicant information, property details, building details and reason for demolition.\n5. Upload the Sale Deed, Patta, EC, Demolition Deed and Demolition Plan, then submit the application.',
    navigation_steps_ta = '1. தமிழ்நாடு நகர்ப்புற மின்னணு கட்டண இணையதளமான https://tnurbanepay.tn.gov.in/ ஐத் திறக்கவும்.\n2. Building Plan Approval சேவைப் பிரிவைக் கண்டறியவும்.\n3. Permission for Demolition of Building என்பதைத் தேர்ந்தெடுக்கவும்.\n4. விண்ணப்பதாரர் விவரங்கள், சொத்து விவரங்கள், கட்டிட விவரங்கள் மற்றும் இடிப்பு காரணத்தை உள்ளிடவும்.\n5. விற்பனைப் பத்திரம், பட்டா, வில்லங்கச் சான்றிதழ், இடிப்பு ஆவணம் மற்றும் இடிப்புத் திட்டத்தைப் பதிவேற்றி விண்ணப்பத்தைச் சமர்ப்பிக்கவும்.',
    direct_service_url = '',
    navigation_verification_status = 'partially_verified',
    updated_at = to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
WHERE id = 'building-construction-demolition-permission';

UPDATE services
SET
    description = 'The prescribed application is Form 1 under Rule 320 of the Tamil Nadu Urban Local Bodies Rules, 2023. Applicants should approach the concerned Municipality or Corporation Commissioner and submit the prescribed application with supporting documents and applicable fees.',
    eligibility = 'Advertising agencies, individuals or organisations intending to erect hoardings, registered applicants as required by the municipality, landowners or applicants having permission from the property owner, applicants satisfying local authority safety and location requirements.',
    required_documents = 'Hoarding erection plan showing height and dimensions, structural stability certificate issued by a registered Structural Engineer Grade I, landowner no-objection certificate (NOC) for private property, government department NOC where applicable, topographical location sketch, applicant or company PAN card, GST certificate, electrical safety test certificate from a licensed electrical engineer, application fee payment receipt.',
    application_url = 'https://www.tnurbantree.tn.gov.in/',
    official_website = 'https://www.tnurbantree.tn.gov.in/',
    status = 'active',
    service_status_text = 'Online Form – Submit at Office',
    application_instructions = '1. Open the official Tamil Nadu Urban Local Bodies website: https://www.tnurbantree.tn.gov.in/.\n2. Locate the Acts & Rules & Manuals section.\n3. Open Tamil Nadu Urban Local Bodies Rules, 2023.\n4. Find Chapter X – Hoardings, Banners and Placards.\n5. Locate Rule 320 – Application for Licence and refer to Form 1. Contact the concerned Municipality or Corporation Commissioner to submit the application.',
    application_instructions_ta = '1. தமிழ்நாடு நகர்ப்புற உள்ளாட்சி அமைப்புகளின் அதிகாரப்பூர்வ இணையதளமான https://www.tnurbantree.tn.gov.in/ ஐத் திறக்கவும்.\n2. Acts & Rules & Manuals பகுதியைக் கண்டறியவும்.\n3. Tamil Nadu Urban Local Bodies Rules, 2023 என்பதைத் திறக்கவும்.\n4. Chapter X – Hoardings, Banners and Placards என்ற பகுதியைக் கண்டறியவும்.\n5. Rule 320 – Application for Licence மற்றும் Form 1 படிவத்தைப் பார்க்கவும். விண்ணப்பத்தைச் சமர்ப்பிக்க சம்பந்தப்பட்ட நகராட்சி அல்லது மாநகராட்சி ஆணையர் அலுவலகத்தை அணுகவும்.',
    navigation_steps = '1. Open the official Tamil Nadu Urban Local Bodies website: https://www.tnurbantree.tn.gov.in/.\n2. Locate the Acts & Rules & Manuals section.\n3. Open Tamil Nadu Urban Local Bodies Rules, 2023.\n4. Find Chapter X – Hoardings, Banners and Placards.\n5. Locate Rule 320 – Application for Licence and refer to Form 1. Contact the concerned Municipality or Corporation Commissioner to submit the application.',
    navigation_steps_ta = '1. தமிழ்நாடு நகர்ப்புற உள்ளாட்சி அமைப்புகளின் அதிகாரப்பூர்வ இணையதளமான https://www.tnurbantree.tn.gov.in/ ஐத் திறக்கவும்.\n2. Acts & Rules & Manuals பகுதியைக் கண்டறியவும்.\n3. Tamil Nadu Urban Local Bodies Rules, 2023 என்பதைத் திறக்கவும்.\n4. Chapter X – Hoardings, Banners and Placards என்ற பகுதியைக் கண்டறியவும்.\n5. Rule 320 – Application for Licence மற்றும் Form 1 படிவத்தைப் பார்க்கவும். விண்ணப்பத்தைச் சமர்ப்பிக்க சம்பந்தப்பட்ட நகராட்சி அல்லது மாநகராட்சி ஆணையர் அலுவலகத்தை அணுகவும்.',
    direct_service_url = '',
    navigation_verification_status = 'partially_verified',
    updated_at = to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
WHERE id = 'building-construction-hoarding-permission';
