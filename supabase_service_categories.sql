-- Creates the admin-managed category catalog used by the application.
CREATE TABLE IF NOT EXISTS public.service_categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

INSERT INTO public.service_categories (id, name, description, created_at, updated_at)
VALUES
('property_land', 'Property & Land', 'Find official land records, registration, survey, planning and approval portals.', now()::text, now()::text),
('property_tax', 'Property Tax', 'Official links for property tax viewing, payment, receipts and assessment.', now()::text, now()::text),
('water_supply', 'Water Supply', 'Official portals for water connections, billing, payments and complaints.', now()::text, now()::text),
('sewerage', 'Sewerage', 'Official sewerage, UGD, septic and blockage service links.', now()::text, now()::text),
('building_construction', 'Building & Construction', 'Planning permission, approval, construction and permission links.', now()::text, now()::text),
('trade_business', 'Trade & Business', 'Official licensing and renewal links for local businesses.', now()::text, now()::text),
('birth_death', 'Birth & Death', 'Civil registration, certificate search and download links.', now()::text, now()::text),
('waste_management', 'Waste Management', 'Local body waste-management and complaint links.', now()::text, now()::text),
('public_complaints', 'Public Complaints', 'Official grievance portals and department complaint links.', now()::text, now()::text),
('citizen_services', 'Citizen Services', 'Bookings, ward details, representatives and public services.', now()::text, now()::text),
('tax_dashboard', 'Tax Dashboard', 'Unified list of official tax and fee payment portals.', now()::text, now()::text),
('certificates', 'Certificates', 'Official certificate application and download sources.', now()::text, now()::text),
('applications', 'Applications', 'Official application links for common local-body services.', now()::text, now()::text),
('public_information', 'Public Information', 'Budgets, tenders, meetings, maps, projects and reports.', now()::text, now()::text),
('welfare_schemes', 'Welfare Schemes', 'Local-body related welfare and development schemes.', now()::text, now()::text),
('payments', 'Payments', 'Official payment gateways only. No payments happen here.', now()::text, now()::text),
('officials_directory', 'Officials Directory', 'Officially published contact and office-directory links.', now()::text, now()::text),
('public_records', 'Public Records', 'Registers, maps, resolutions and asset records from official sources.', now()::text, now()::text),
('emergency_services', 'Emergency Services', 'Official emergency and essential public-service information.', now()::text, now()::text),
('public_utilities', 'Public Utilities', 'Public toilets, parks, halls, markets, libraries and other utilities.', now()::text, now()::text),
('electricity / utility services', 'Electricity / Utility Services', 'Electricity bill status, payment and other official utility-service information.', now()::text, now()::text),
('transparency', 'Transparency', 'RTI, budget, audit, tenders, citizen charter and timelines.', now()::text, now()::text)
ON CONFLICT (id) DO NOTHING;

-- Add any category IDs already used by services but missing from the catalog.
INSERT INTO public.service_categories (id, name, description, created_at, updated_at)
SELECT DISTINCT s.category,
       initcap(replace(replace(s.category, '_', ' '), '/', ' / ')),
       '', now()::text, now()::text
FROM public.services s
WHERE s.category IS NOT NULL
  AND s.category <> ''
  AND NOT EXISTS (
      SELECT 1 FROM public.service_categories c WHERE c.id = s.category
  );
