# Tamil Nadu Local Government Service Gateway

## Purpose

Tamil Nadu Local Government Service Gateway is an information and navigation website for local government services in Tamil Nadu.

It is not a government portal and not a replacement for official Government websites.

The gateway helps citizens:

- Find the correct official service website
- Understand service category, department, eligibility and document guidance
- Open the official Government website
- Save favourite services
- Save recently visited services
- Save personal form-assist details
- Save official portal account notes
- Save document checklist notes
- Report broken or missing official links

All real government actions must happen only on official Government websites.

## Strict Gateway Policy

This app must never:

- Submit applications to the Government
- Collect taxes, bills, fees or payments
- Issue certificates
- Store government service records
- Create duplicate government forms
- Create official portal accounts for users
- Store official portal passwords
- Auto-login to official Government websites
- Auto-submit forms on official Government websites
- Upload documents into official Government websites automatically

This app may:

- Display official links
- Open official websites
- Store user-owned bookmarks
- Store user-owned profile details for copy/paste form assist
- Store portal usernames and password hints only
- Store document checklist metadata only
- Help users copy their own details while manually filling official forms

## Why Auto Login and Auto Fill Are Not Implemented

Official Government portals run on separate secure domains. A normal website cannot safely or legally control those pages after redirect.

Automatic official-site account creation, login, password reuse, CAPTCHA/OTP handling, document upload, and form submission are not implemented because:

- Browsers block cross-domain form control through the Same-Origin Policy
- Government sites may use OTP, CAPTCHA, sessions, CSRF tokens and security checks
- Reusing one password across many government websites is unsafe
- Storing government portal passwords inside this app would be a serious security risk
- Official websites may not permit automation under their terms
- Citizens must personally review and confirm applications and payments

The safe design is Form Assist:

1. Save reusable details in Profile Vault.
2. Save document checklist notes.
3. Open the official website.
4. Copy details from this gateway.
5. Paste or type them manually into the official form.
6. Submit only on the official Government website.

## Included Service Categories

- Property & Land
- Property Tax
- Water Supply
- Sewerage
- Building & Construction
- Trade & Business
- Birth & Death
- Waste Management
- Public Complaints
- Citizen Services
- Tax Dashboard
- Certificates
- Applications
- Public Information
- Welfare Schemes
- Payments
- Officials Directory
- Public Records
- Emergency Services
- Public Utilities
- Transparency

The current catalog contains 233 service entries across 21 categories.

## Pages and Behavior

### Dashboard

Shows:

- Number of indexed services
- Number of categories
- Count of official payment links
- Count of official application links
- Gateway-only notices
- Main category tiles
- Form Assist explanation

### Service Directory

Allows:

- Global search
- Category filtering
- Local body filtering
- Service detail viewing
- Opening official websites
- Bookmarking services
- Sharing services
- Reporting broken links

Each service detail shows:

- Service name
- Short description
- Eligibility guidance
- Required document guidance
- Processing department
- Supported local bodies
- Official website
- Official application link where available
- Official payment link where available
- Official status link where available
- Official download link where available

### Profile Vault

Login-protected page for optional citizen-owned reusable details.

Fields:

- Full name
- Tamil name
- Date of birth
- Gender
- Phone
- Email
- Aadhaar last 4 digits only
- Guardian name
- Door number
- Street
- Village / town
- Local body
- District
- Taluk
- Pincode
- Notes

Important:

- Full Aadhaar number is not stored.
- Profile details are for copy/paste assistance only.
- Profile details are not sent to official websites automatically.

### Official Portal Accounts

Login-protected page for keeping account notes.

Fields:

- Official portal name
- Official URL
- Username / registered mobile / email
- Password hint only
- Account status
- Notes

Important:

- Real passwords are not stored.
- The app does not create official accounts.
- The app does not log in to official portals.
- Users open the official login page and authenticate manually.

### Document Checklist

Login-protected page for document reminders.

Fields:

- Document type
- Document number hint
- File location note
- Issuing authority
- Expiry date
- Notes

Important:

- Actual document files are not uploaded.
- The app stores checklist metadata only.
- Users upload documents manually on official websites.

### Saved Services

Login-protected list of bookmarked service IDs.

### Recently Visited

Login-protected list of official services opened from the gateway.

### Local Bodies

Displays Tamil Nadu local government structure:

- Village Panchayat
- Panchayat Union / Block
- District Panchayat
- Town Panchayat
- Municipality
- Municipal Corporation
- Cantonment where applicable

### Emergency Services

Displays official emergency references:

- Police
- Fire and Rescue
- Ambulance
- Disaster Management

### Feedback

Login-protected feedback for:

- Missing services
- Broken links
- Incorrect descriptions
- Improvement suggestions

## Mobile Features

Included:

- Responsive layout
- Global search
- Category filter
- Local body filter
- Tamil / English interface
- Dark mode
- Voice search where browser supports Web Speech API
- QR image scan where browser supports BarcodeDetector
- Bookmarks
- Recently visited services
- Share service using Web Share API where available
- Clipboard copy for Form Assist
- Browser notifications for gateway updates where supported

## Technology Stack

### Backend

- Python
- Python standard library `http.server`
- `sqlite3`
- `json`
- `http.cookies`
- `hashlib`
- `uuid`

No Flask, Django, Node backend, or external backend dependency is required.

### Frontend

- HTML
- CSS
- JavaScript
- Browser Fetch API
- Web Speech API
- Notifications API
- Web Share API
- Clipboard API
- BarcodeDetector API where supported

### Database

- SQLite database file: `gateway_user_data.db`

### Authentication

- Email and password login
- Cookie-based session token
- Session tokens stored in SQLite
- Passwords are SHA-256 hashed in this local prototype

Production recommendation:

- Use a stronger password hashing algorithm such as Argon2id or bcrypt
- Use HTTPS
- Add CSRF protection
- Add account recovery
- Encrypt sensitive profile data at rest
- Use secure secret management

## Database Tables

### users

Stores gateway account users.

Fields:

- id
- name
- email
- password_hash
- created_at

### sessions

Stores active gateway sessions.

Fields:

- token
- user_id
- created_at

### bookmarks

Stores saved service IDs.

Fields:

- user_id
- service_id
- created_at

### recent_visits

Stores recently opened service IDs.

Fields:

- id
- user_id
- service_id
- visited_at

### profile_vault

Stores optional form-assist profile details.

Fields:

- user_id
- full_name
- tamil_name
- date_of_birth
- gender
- phone
- email
- aadhaar_last4
- door_no
- street
- village_town
- local_body
- district
- taluk
- pincode
- guardian_name
- notes
- updated_at

### portal_accounts

Stores official portal account notes.

Fields:

- id
- user_id
- portal_name
- official_url
- username
- password_hint
- account_status
- notes
- updated_at

### document_checklist

Stores document checklist metadata.

Fields:

- id
- user_id
- document_type
- document_number_hint
- file_location_note
- issuing_authority
- expiry_date
- notes
- updated_at

### feedback

Stores gateway feedback and broken-link reports.

Fields:

- id
- user_id
- service_id
- type
- message
- created_at

## Stored Data Policy

The app stores only gateway support data:

- Gateway users
- Gateway sessions
- Saved service IDs
- Recent service IDs
- Optional profile-assist details
- Portal account notes without passwords
- Document checklist metadata without files
- Feedback and broken-link reports

The app does not store:

- Government application records
- Government complaint records
- Tax records
- Payment records
- Certificate records
- Official portal passwords
- Uploaded identity documents

## Run

Use:

```powershell
.\run_app.cmd
```

Or:

```powershell
& 'C:\Users\lenovo\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' server.py
```

Then open:

```text
http://127.0.0.1:8000
```

## Demo Account

```text
Email: citizen@gateway.local
Password: gateway123
```

## Files

- `server.py` - Python backend and service catalog
- `static/index.html` - main web page
- `static/styles.css` - responsive visual design
- `static/app.js` - browser app behavior
- `run_app.cmd` - Windows launcher
- `run_app.ps1` - PowerShell launcher
- `gateway_user_data.db` - local SQLite data file created at runtime

## Future Production Roadmap

Possible future upgrades:

- Real official-link verification admin workflow
- Strong encrypted profile vault
- User-managed password manager integration instead of storing passwords
- Native Android app using Custom Tabs
- Deep links to official mobile apps where published
- Secure document vault with encryption and explicit upload controls
- Broken-link review dashboard
- Role-based content editor
- HTTPS deployment
- Privacy policy and consent screens
- Audit logs for user-controlled data changes

## Google Login Setup

The current local app shows a Google login button, but real Google login needs production OAuth configuration.

Steps:

1. Create a project in Google Cloud Console.
2. Open APIs & Services.
3. Configure the OAuth consent screen.
4. Create an OAuth 2.0 Client ID for a web application.
5. Add an authorized redirect URL, for example:

```text
https://your-domain.com/api/google-callback
```

6. Store the Google Client ID and Client Secret securely on the backend.
7. Add a backend callback route that verifies the Google ID token.
8. After verification, create or find the gateway user by email.
9. Start a normal gateway session cookie.
10. Deploy with HTTPS. Google OAuth should not be used on plain HTTP in production.

Recommended providers that make this easier:

- Firebase Authentication
- Auth0
- Supabase Auth
- Google Identity Services with a custom backend callback

## Forgot Password Setup

The local app cannot send real password reset emails because no email provider is connected.

Production steps:

1. Connect an email provider such as SMTP, SendGrid, Amazon SES, Firebase Auth, Auth0, or Supabase Auth.
2. Add a `password_reset_tokens` table with:

```text
email
token_hash
expires_at
used_at
created_at
```

3. When the user clicks Forgot Password, generate a secure random token.
4. Store only the hashed token in the database.
5. Email a reset link:

```text
https://your-domain.com/reset-password?token=...
```

6. Let the user set a new password from that link.
7. Hash the new password and update the user record.
8. Mark the reset token as used.
9. Expire old sessions for that user.

For faster production implementation, use Firebase Auth, Supabase Auth, or Auth0 because they already include verified email, Google login and forgot-password flows.

## Current Implementation Notes

The codebase now includes:

- Google OAuth login routes on the backend
- A secure OAuth state table
- A dedicated reset-password page at `/reset-password`
- A password-reset token table storing token hashes only
- SMTP-based reset email support when environment variables are configured
- Password hash upgrade support for existing accounts

Required environment variables for production:

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URI`
- `SITE_URL`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`

If Google OAuth or SMTP is not configured, the routes remain safe but production sign-in / reset-email delivery requires those provider settings.

## Service Navigation Research

Service navigation guidance is stored on the existing `services` records. The resumable
research utility checks the stored official destinations in batches and writes reachability
evidence to `service_navigation_research` only when `--apply` is supplied. It does not mark a
service verified merely because a homepage responds, and it never replaces existing guidance.

Run a dry check after the database is reachable:

```text
python research_service_navigation.py --batch-size 20 --delay 1 --report navigation-audit.json
```

Persist the audit evidence:

```text
python research_service_navigation.py --apply --batch-size 20 --delay 1 --report navigation-audit.json
```

The administrator can then review and update service-specific menu paths, English/Tamil
instructions, direct application URLs, and verification status from the existing service editor.
