-- Updates existing service records from the supplied service research.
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
    description = 'A Building Completion Certificate is an official certificate issued by the competent planning authority after verifying that a building has been constructed according to the approved building plan and applicable building regulations. It confirms that construction has been completed in accordance with the approved permission and may be required before permanent electricity, water supply and sewerage connections, depending on the building category and applicable rules.',
    navigation_verification_status = 'partially_verified',
    updated_at = to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
WHERE id = 'building-construction-building-completion-certificate';

UPDATE services
SET
    description = 'A Building License is permission issued by the relevant local authority to allow a person to construct a building legally. It confirms that the proposed construction has received the required building permission under applicable building rules and is generally associated with the approved building plan and planning approval. Its purpose is to ensure that construction follows government regulations, land-use rules, safety requirements and approved construction plans.',
    navigation_verification_status = 'partially_verified',
    updated_at = to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
WHERE id = 'building-construction-building-license';

UPDATE services
SET
    navigation_verification_status = 'partially_verified',
    updated_at = to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
WHERE id = 'building-construction-building-plan-approval';

UPDATE services
SET
    department = 'Chief Electoral Officer, Tamil Nadu',
    description = 'Election Information provides citizens with official information about elections conducted in Tamil Nadu, including voter registration details, electoral roll information, polling station details, election schedules, candidate information, election notifications and voter-related services. It helps citizens access election information and participate in the democratic process.',
    eligibility = 'All Indian citizens, eligible voters aged 18 years or above for voter registration, registered voters seeking electoral roll information, and citizens seeking polling station and election details.',
    required_documents = 'No documents are required for general election information searches. An EPIC/Voter ID number or registered details may be required for certain voter searches. Age proof and residence proof may be required for new voter registration, along with a passport-size photograph where applicable.',
    application_url = 'https://www.elections.tn.gov.in/',
    official_website = 'https://www.elections.tn.gov.in/',
    status = 'active',
    service_status_text = 'Information/Search Only',
    application_instructions = E'1. Open https://www.elections.tn.gov.in/.\n2. Locate the Electoral Services or Voter Services section.\n3. Select the required option, such as Electoral Roll, Polling Station or Election Information.\n4. Enter the required voter or constituency details, if requested.\n5. View the election schedule, voter details, polling information or relevant notifications.',
    application_instructions_ta = E'1. https://www.elections.tn.gov.in/ என்ற அதிகாரப்பூர்வ இணையதளத்தைத் திறக்கவும்.\n2. Electoral Services அல்லது Voter Services பகுதியைக் கண்டறியவும்.\n3. Electoral Roll, Polling Station அல்லது Election Information போன்ற தேவையான விருப்பத்தைத் தேர்ந்தெடுக்கவும்.\n4. கேட்கப்பட்டால் வாக்காளர் அல்லது தொகுதி விவரங்களை உள்ளிடவும்.\n5. தேர்தல் அட்டவணை, வாக்காளர் விவரங்கள், வாக்குச்சாவடி தகவல்கள் அல்லது அறிவிப்புகளைப் பார்க்கவும்.',
    navigation_steps = E'1. Open https://www.elections.tn.gov.in/.\n2. Locate the Electoral Services or Voter Services section.\n3. Select the required option, such as Electoral Roll, Polling Station or Election Information.\n4. Enter the required voter or constituency details, if requested.\n5. View the election schedule, voter details, polling information or relevant notifications.',
    navigation_steps_ta = E'1. https://www.elections.tn.gov.in/ என்ற அதிகாரப்பூர்வ இணையதளத்தைத் திறக்கவும்.\n2. Electoral Services அல்லது Voter Services பகுதியைக் கண்டறியவும்.\n3. Electoral Roll, Polling Station அல்லது Election Information போன்ற தேவையான விருப்பத்தைத் தேர்ந்தெடுக்கவும்.\n4. கேட்கப்பட்டால் வாக்காளர் அல்லது தொகுதி விவரங்களை உள்ளிடவும்.\n5. தேர்தல் அட்டவணை, வாக்காளர் விவரங்கள், வாக்குச்சாவடி தகவல்கள் அல்லது அறிவிப்புகளைப் பார்க்கவும்.',
    direct_service_url = '',
    navigation_verification_status = 'verified',
    updated_at = to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
WHERE id = 'citizen-services-election-information';

UPDATE services
SET
    department = 'Commissionerate of Municipal Administration / Concerned Urban Local Body',
    description = 'Marriage Hall Booking allows citizens to reserve a marriage hall maintained by a Municipality or Corporation for weddings and related functions. Citizens can check hall availability, obtain booking information and reserve the facility according to the local authority rules.',
    eligibility = 'Bride or bridegroom, parents or legal representatives, individuals organising marriage functions, authorised applicants, and applicants willing to pay applicable booking fees and deposits.',
    required_documents = 'Applicant identity proof, address proof, completed marriage hall booking application, proposed marriage date, bride and bridegroom identity details, bride and bridegroom age proof, marriage function details, applicable booking fee receipt and security deposit receipt.',
    application_url = 'https://www.tnurbantree.tn.gov.in/',
    official_website = 'https://www.tnurbantree.tn.gov.in/',
    status = 'active',
    service_status_text = 'Online Form – Submit at Office',
    application_instructions = E'1. Open https://www.tnurbantree.tn.gov.in/.\n2. Select your Municipality or Corporation.\n3. Open the Citizen Services or Public Facilities section.\n4. Search for Marriage Hall Booking and check the hall availability and booking instructions.\n5. Download or collect the application form and submit it with the required documents and fees to the concerned local body.',
    application_instructions_ta = E'1. https://www.tnurbantree.tn.gov.in/ என்ற இணையதளத்தைத் திறக்கவும்.\n2. உங்கள் நகராட்சி அல்லது மாநகராட்சியைத் தேர்ந்தெடுக்கவும்.\n3. Citizen Services அல்லது Public Facilities பகுதியைத் திறக்கவும்.\n4. Marriage Hall Booking என்பதைத் தேடி மண்டபத்தின் காலியிட விவரங்கள் மற்றும் முன்பதிவு வழிமுறைகளைப் பார்க்கவும்.\n5. விண்ணப்பப் படிவத்தைப் பதிவிறக்கி அல்லது அலுவலகத்தில் பெற்று, தேவையான ஆவணங்கள் மற்றும் கட்டணத்துடன் சமர்ப்பிக்கவும்.',
    navigation_steps = E'1. Open https://www.tnurbantree.tn.gov.in/.\n2. Select your Municipality or Corporation.\n3. Open the Citizen Services or Public Facilities section.\n4. Search for Marriage Hall Booking and check the hall availability and booking instructions.\n5. Download or collect the application form and submit it with the required documents and fees to the concerned local body.',
    navigation_steps_ta = E'1. https://www.tnurbantree.tn.gov.in/ என்ற இணையதளத்தைத் திறக்கவும்.\n2. உங்கள் நகராட்சி அல்லது மாநகராட்சியைத் தேர்ந்தெடுக்கவும்.\n3. Citizen Services அல்லது Public Facilities பகுதியைத் திறக்கவும்.\n4. Marriage Hall Booking என்பதைத் தேடி மண்டபத்தின் காலியிட விவரங்கள் மற்றும் முன்பதிவு வழிமுறைகளைப் பார்க்கவும்.\n5. விண்ணப்பப் படிவத்தைப் பதிவிறக்கி அல்லது அலுவலகத்தில் பெற்று, தேவையான ஆவணங்கள் மற்றும் கட்டணத்துடன் சமர்ப்பிக்கவும்.',
    direct_service_url = '',
    navigation_verification_status = 'partially_verified',
    updated_at = to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
WHERE id = 'citizen-services-marriage-hall-booking';

UPDATE services
SET
    department = 'Rural Development and Panchayat Raj Department, Tamil Nadu',
    description = 'Panchayat President Details provides information about the elected President of a Village Panchayat. Citizens can use this service to identify their Panchayat President and obtain publicly available contact and administrative details.',
    eligibility = 'All citizens, residents of the concerned Village Panchayat, individuals seeking Panchayat administration information, and citizens wishing to contact the elected Panchayat President.',
    required_documents = 'No documents are required for viewing publicly available Panchayat President details.',
    application_url = 'https://tnrd.tn.gov.in/',
    official_website = 'https://tnrd.tn.gov.in/',
    status = 'active',
    service_status_text = 'Information/Search Only',
    application_instructions = E'1. Open https://tnrd.tn.gov.in/.\n2. Locate the Village Panchayat or Panchayat Administration section.\n3. Select the relevant district.\n4. Select the concerned Block and Village Panchayat.\n5. Search for Panchayat President Details and view the available information.',
    application_instructions_ta = E'1. https://tnrd.tn.gov.in/ என்ற அதிகாரப்பூர்வ இணையதளத்தைத் திறக்கவும்.\n2. Village Panchayat அல்லது Panchayat Administration பகுதியைக் கண்டறியவும்.\n3. சம்பந்தப்பட்ட மாவட்டத்தைத் தேர்ந்தெடுக்கவும்.\n4. சம்பந்தப்பட்ட ஒன்றியம் மற்றும் கிராம ஊராட்சியைத் தேர்ந்தெடுக்கவும்.\n5. Panchayat President Details என்பதைத் தேடி கிடைக்கும் விவரங்களைப் பார்க்கவும்.',
    navigation_steps = E'1. Open https://tnrd.tn.gov.in/.\n2. Locate the Village Panchayat or Panchayat Administration section.\n3. Select the relevant district.\n4. Select the concerned Block and Village Panchayat.\n5. Search for Panchayat President Details and view the available information.',
    navigation_steps_ta = E'1. https://tnrd.tn.gov.in/ என்ற அதிகாரப்பூர்வ இணையதளத்தைத் திறக்கவும்.\n2. Village Panchayat அல்லது Panchayat Administration பகுதியைக் கண்டறியவும்.\n3. சம்பந்தப்பட்ட மாவட்டத்தைத் தேர்ந்தெடுக்கவும்.\n4. சம்பந்தப்பட்ட ஒன்றியம் மற்றும் கிராம ஊராட்சியைத் தேர்ந்தெடுக்கவும்.\n5. Panchayat President Details என்பதைத் தேடி கிடைக்கும் விவரங்களைப் பார்க்கவும்.',
    direct_service_url = '',
    navigation_verification_status = 'partially_verified',
    updated_at = to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
WHERE id = 'citizen-services-panchayat-president-details';

UPDATE services
SET
    department = 'Commissionerate of Municipal Administration / Concerned Pension Authority',
    description = 'Pension Information provides details about pension schemes and pension-related benefits available to eligible citizens, including old-age, widow and disability pensions, eligibility requirements, application procedures and pension payment details depending on the selected scheme.',
    eligibility = 'Eligibility depends on the selected pension scheme, including senior citizens meeting prescribed age requirements, widows satisfying scheme conditions, persons with disabilities meeting prescribed disability criteria, economically disadvantaged applicants, and applicants satisfying applicable income and residency requirements.',
    required_documents = 'Aadhaar card, age proof, residence proof, income certificate, bank passbook, passport-size photograph, ration card, disability certificate where applicable, death certificate of spouse where applicable, widow certificate where applicable, and scheme-specific application form.',
    application_url = 'https://www.tnurbantree.tn.gov.in/',
    official_website = 'https://www.tnurbantree.tn.gov.in/',
    status = 'active',
    service_status_text = 'Information/Search Only',
    application_instructions = E'1. Open https://www.tnurbantree.tn.gov.in/.\n2. Select the concerned Municipality or Corporation.\n3. Locate the Citizen Services or Welfare Services section.\n4. Search for Pension Information and open the available details.\n5. Check the pension scheme, eligibility, required documents and application instructions.',
    application_instructions_ta = E'1. https://www.tnurbantree.tn.gov.in/ என்ற இணையதளத்தைத் திறக்கவும்.\n2. சம்பந்தப்பட்ட நகராட்சி அல்லது மாநகராட்சியைத் தேர்ந்தெடுக்கவும்.\n3. Citizen Services அல்லது Welfare Services பகுதியைக் கண்டறியவும்.\n4. Pension Information என்பதைத் தேடி கிடைக்கும் விவரங்களைத் திறக்கவும்.\n5. ஓய்வூதியத் திட்டம், தகுதி, தேவையான ஆவணங்கள் மற்றும் விண்ணப்ப வழிமுறைகளைப் பார்க்கவும்.',
    navigation_steps = E'1. Open https://www.tnurbantree.tn.gov.in/.\n2. Select the concerned Municipality or Corporation.\n3. Locate the Citizen Services or Welfare Services section.\n4. Search for Pension Information and open the available details.\n5. Check the pension scheme, eligibility, required documents and application instructions.',
    navigation_steps_ta = E'1. https://www.tnurbantree.tn.gov.in/ என்ற இணையதளத்தைத் திறக்கவும்.\n2. சம்பந்தப்பட்ட நகராட்சி அல்லது மாநகராட்சியைத் தேர்ந்தெடுக்கவும்.\n3. Citizen Services அல்லது Welfare Services பகுதியைக் கண்டறியவும்.\n4. Pension Information என்பதைத் தேடி கிடைக்கும் விவரங்களைத் திறக்கவும்.\n5. ஓய்வூதியத் திட்டம், தகுதி, தேவையான ஆவணங்கள் மற்றும் விண்ணப்ப வழிமுறைகளைப் பார்க்கவும்.',
    direct_service_url = '',
    navigation_verification_status = 'partially_verified',
    updated_at = to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
WHERE id = 'citizen-services-pension-information';

UPDATE services
SET
    department = 'Commissionerate of Municipal Administration / Concerned Urban Local Body',
    description = 'Public Ground Booking allows citizens, organisations and institutions to request permission to use public grounds maintained by a Municipality or Corporation for sports activities, cultural events, public meetings, exhibitions and other approved activities.',
    eligibility = 'Individual citizens, registered associations, sports clubs, educational institutions, event organisers, community organisations, and applicants agreeing to the local authority ground-usage conditions.',
    required_documents = 'Applicant identity proof, address proof, completed ground booking application, event purpose, proposed event date, requested ground details, event organiser details, organisation registration certificate where applicable, event permission documents where applicable, applicable booking fee receipt and security deposit receipt.',
    application_url = 'https://www.tnurbantree.tn.gov.in/',
    official_website = 'https://www.tnurbantree.tn.gov.in/',
    status = 'active',
    service_status_text = 'Online Form – Submit at Office',
    application_instructions = E'1. Open https://www.tnurbantree.tn.gov.in/.\n2. Select the concerned Municipality or Corporation.\n3. Open the Citizen Services or Public Facilities section.\n4. Locate Public Ground Booking and check the available ground and booking instructions.\n5. Obtain the application form and submit it with the required documents and fees to the concerned local body.',
    application_instructions_ta = E'1. https://www.tnurbantree.tn.gov.in/ என்ற இணையதளத்தைத் திறக்கவும்.\n2. சம்பந்தப்பட்ட நகராட்சி அல்லது மாநகராட்சியைத் தேர்ந்தெடுக்கவும்.\n3. Citizen Services அல்லது Public Facilities பகுதியைத் திறக்கவும்.\n4. Public Ground Booking என்பதைத் தேடி, கிடைக்கும் மைதானம் மற்றும் முன்பதிவு வழிமுறைகளைப் பார்க்கவும்.\n5. விண்ணப்பப் படிவத்தைப் பெற்று, தேவையான ஆவணங்கள் மற்றும் கட்டணத்துடன் உள்ளாட்சி அலுவலகத்தில் சமர்ப்பிக்கவும்.',
    navigation_steps = E'1. Open https://www.tnurbantree.tn.gov.in/.\n2. Select the concerned Municipality or Corporation.\n3. Open the Citizen Services or Public Facilities section.\n4. Locate Public Ground Booking and check the available ground and booking instructions.\n5. Obtain the application form and submit it with the required documents and fees to the concerned local body.',
    navigation_steps_ta = E'1. https://www.tnurbantree.tn.gov.in/ என்ற இணையதளத்தைத் திறக்கவும்.\n2. சம்பந்தப்பட்ட நகராட்சி அல்லது மாநகராட்சியைத் தேர்ந்தெடுக்கவும்.\n3. Citizen Services அல்லது Public Facilities பகுதியைத் திறக்கவும்.\n4. Public Ground Booking என்பதைத் தேடி, கிடைக்கும் மைதானம் மற்றும் முன்பதிவு வழிமுறைகளைப் பார்க்கவும்.\n5. விண்ணப்பப் படிவத்தைப் பெற்று, தேவையான ஆவணங்கள் மற்றும் கட்டணத்துடன் உள்ளாட்சி அலுவலகத்தில் சமர்ப்பிக்கவும்.',
    direct_service_url = '',
    navigation_verification_status = 'partially_verified',
    updated_at = to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
WHERE id = 'citizen-services-public-ground-booking';

UPDATE services
SET
    department = 'Commissionerate of Municipal Administration / Concerned Urban Local Body',
    description = 'Ward Details provides information about administrative wards within a Municipality or Corporation, including ward number, boundaries, covered streets, ward names and related local administration details. It helps citizens identify their local administrative ward and access the correct municipal services and representatives.',
    eligibility = 'All citizens, residents of the concerned Municipality or Corporation, property owners seeking ward information, and individuals looking for their local ward and administrative boundaries.',
    required_documents = 'No documents are required for viewing publicly available ward information. A property address, door number or street name may be needed to identify the relevant ward.',
    application_url = 'https://www.tnurbantree.tn.gov.in/',
    official_website = 'https://www.tnurbantree.tn.gov.in/',
    status = 'active',
    service_status_text = 'Information/Search Only',
    application_instructions = E'1. Open https://www.tnurbantree.tn.gov.in/.\n2. Select your Municipality or Corporation.\n3. Locate the Ward Details, Ward Information or Local Body Election section.\n4. Select the relevant ward number or search using the street or locality name.\n5. View the ward boundaries, covered streets and available ward-related information.',
    application_instructions_ta = E'1. https://www.tnurbantree.tn.gov.in/ என்ற இணையதளத்தைத் திறக்கவும்.\n2. உங்கள் நகராட்சி அல்லது மாநகராட்சியைத் தேர்ந்தெடுக்கவும்.\n3. Ward Details, Ward Information அல்லது Local Body Election பகுதியைக் கண்டறியவும்.\n4. சம்பந்தப்பட்ட வார்டு எண்ணைத் தேர்ந்தெடுக்கவும் அல்லது தெரு / பகுதி பெயரைப் பயன்படுத்தித் தேடவும்.\n5. வார்டு எல்லைகள், அதில் உள்ள தெருக்கள் மற்றும் தொடர்புடைய விவரங்களைப் பார்க்கவும்.',
    navigation_steps = E'1. Open https://www.tnurbantree.tn.gov.in/.\n2. Select your Municipality or Corporation.\n3. Locate the Ward Details, Ward Information or Local Body Election section.\n4. Select the relevant ward number or search using the street or locality name.\n5. View the ward boundaries, covered streets and available ward-related information.',
    navigation_steps_ta = E'1. https://www.tnurbantree.tn.gov.in/ என்ற இணையதளத்தைத் திறக்கவும்.\n2. உங்கள் நகராட்சி அல்லது மாநகராட்சியைத் தேர்ந்தெடுக்கவும்.\n3. Ward Details, Ward Information அல்லது Local Body Election பகுதியைக் கண்டறியவும்.\n4. சம்பந்தப்பட்ட வார்டு எண்ணைத் தேர்ந்தெடுக்கவும் அல்லது தெரு / பகுதி பெயரைப் பயன்படுத்தித் தேடவும்.\n5. வார்டு எல்லைகள், அதில் உள்ள தெருக்கள் மற்றும் தொடர்புடைய விவரங்களைப் பார்க்கவும்.',
    direct_service_url = '',
    navigation_verification_status = 'verified',
    updated_at = to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
WHERE id = 'citizen-services-ward-details';
