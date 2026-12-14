const state = {
  data: { services: [], categories: [] },
  view: "dashboard",
  lang: localStorage.getItem("gateway_lang") === "ta" ? "ta" : "en",
  dark: localStorage.getItem("gateway_dark") === "true",
  activeServiceId: "",
  aiContextServiceId: "",
  aiConversationId: "",
  aiVoiceRecognition: null,
  aiVoiceActive: false,
  aiVoiceShouldSubmit: false,
  aiVoiceTranscript: "",
  feedbackType: "Feedback",
  pendingVaultView: "profile",
  vaultAccessView: "",
  securityMode: "pin",
  securityPattern: [],
  securityCurrentPattern: [],
  securityNewPattern: [],
  securityConfirmPattern: [],
  vaultPattern: [],
  directoryFilters: { q: "", category: "", body: "" },
  voiceRecognition: null,
  selectedPortalAccount: null,
  selectedDocument: null,
  expiryNotified: {},
  bootstrapPromise: null
};
const pendingRequests = new Map();

function clearPrivateSessionState(renderNow = true) {
  state.data = {
    ...state.data,
    user: null,
    settings: null,
    bookmarks: [],
    recent: [],
    myBrokenLinkReports: [],
    profile: null,
    portalAccounts: [],
    documents: [],
    vaultConfigured: false,
    vaultUnlocked: false
  };
  state.activeServiceId = "";
  state.aiContextServiceId = "";
  state.aiConversationId = "";
  state.selectedPortalAccount = null;
  state.selectedDocument = null;
  state.vaultAccessView = "";
  if (renderNow) render();
}

async function runButtonAction(button, busyLabel, action) {
  if (!button || button.dataset.busy === "true") return;
  const originalLabel = button.textContent;
  button.dataset.busy = "true";
  button.disabled = true;
  if (busyLabel) button.textContent = busyLabel;
  try {
    return await action();
  } finally {
    button.disabled = false;
    button.dataset.busy = "false";
    button.textContent = originalLabel;
  }
}

const i18n = {
  en: {
    brand: "TN Local Service Gateway",
    brandSub: "Official links, one organized place",
    dashboard: "Dashboard",
    directory: "Service Directory",
    profile: "Profile Vault",
    accounts: "Portal Accounts",
    documents: "Documents",
    bookmarks: "Saved Services",
    recent: "Recently Visited",
    localBodies: "Local Bodies",
    emergency: "Emergency",
    feedback: "Feedback",
    gatewayOnly: "Gateway only. Official websites complete all transactions.",
    eyebrow: "Information and navigation platform only",
    darkMode: "Dark Mode",
    login: "Login",
    logout: "Logout",
    important: "Important",
    heroTitle: "Tamil Nadu Local Government Service Gateway",
    heroText: "Discover the right official portal for local body services. This website never processes applications, payments, certificates, or government records.",
    browseServices: "Browse Services",
    voiceSearch: "Voice Search",
    qrScan: "QR Scan",
    account: "Gateway Account",
    accountSub: "Used only for bookmarks, recently visited services and feedback.",
    register: "Register",
    feedbackSub: "This feedback helps maintain the gateway directory."
    ,search: "Search services"
    ,allCategories: "All categories"
    ,allLocalBodies: "All local bodies"
    ,details: "Details"
    ,officialWebsite: "Official website"
    ,noResults: "No service matched your search."
    ,loading: "Loading..."
    ,aiMode: "AI Mode"
    ,settings: "Settings"
    ,searchingServices: "Finding the relevant government service..."
    ,preparingAnswer: "Preparing your answer..."
    ,voiceStart: "Start voice input"
    ,voiceStop: "Stop recording"
    ,voiceListening: "Listening... Click the microphone again to stop."
    ,aiPlaceholder: "Ask about water connection, Chitta, birth certificate..."
    ,aiUnavailable: "The AI service is temporarily unavailable. I can still show the available service information."
    ,readAnswer: "Read answer aloud"
    ,stopReading: "Stop reading"
    ,signingIn: "Signing in..."
    ,password: { show: "Show", hide: "Hide" }
    ,vault: { unlock: "Unlock Secure Vault", create: "Create Secure Vault PIN", enterLock: "Enter your lock to view protected modules.", createPin: "Create a PIN to protect your saved details.", pin: "Vault PIN", unlockButton: "Unlock" }
    ,common: { close: "Close", cancel: "Cancel" }
    ,modules: { profile: "Profile Wallet", accounts: "Portal Account", documents: "Documents", bookmarks: "Saved Services", recent: "Recently Visited" }
  },
  ta: {
    brand: "தமிழ்நாடு உள்ளாட்சி சேவை நுழைவாயில்",
    brandSub: "அதிகாரப்பூர்வ இணைப்புகள் ஒரே இடத்தில்",
    dashboard: "டாஷ்போர்டு",
    directory: "சேவை அடைவு",
    profile: "சுயவிவர சேமிப்பு",
    accounts: "தள கணக்குகள்",
    documents: "ஆவணங்கள்",
    bookmarks: "சேமித்த சேவைகள்",
    recent: "சமீபத்தில் பார்த்தவை",
    localBodies: "உள்ளாட்சி அமைப்புகள்",
    emergency: "அவசர சேவைகள்",
    feedback: "கருத்து",
    gatewayOnly: "இது வழிகாட்டி மட்டும். அனைத்து பரிவர்த்தனைகளும் அரசு தளங்களில் மட்டுமே.",
    eyebrow: "தகவல் மற்றும் வழிநடத்தல் தளம் மட்டும்",
    darkMode: "இருண்ட முறை",
    login: "உள்நுழை",
    logout: "வெளியேறு",
    important: "முக்கியம்",
    heroTitle: "தமிழ்நாடு உள்ளாட்சி சேவை நுழைவாயில்",
    heroText: "உள்ளாட்சி சேவைகளுக்கான சரியான அரசு தளத்தை கண்டுபிடிக்க உதவும். இந்த தளம் விண்ணப்பம், கட்டணம், சான்றிதழ், அரசு பதிவுகள் எதையும் செயலாக்காது.",
    browseServices: "சேவைகள் பார்க்க",
    voiceSearch: "குரல் தேடல்",
    qrScan: "QR ஸ்கேன்",
    account: "நுழைவாயில் கணக்கு",
    accountSub: "சேமித்த சேவைகள், சமீப பார்வை, கருத்து ஆகியவற்றுக்காக மட்டும்.",
    register: "பதிவு",
    feedbackSub: "இந்த கருத்து நுழைவாயில் இணைப்புகளை சரிசெய்ய உதவும்."
    ,search: "சேவைகளைத் தேட"
    ,allCategories: "அனைத்து வகைகளும்"
    ,allLocalBodies: "அனைத்து உள்ளாட்சி அமைப்புகளும்"
    ,details: "விவரங்கள்"
    ,officialWebsite: "அதிகாரப்பூர்வ இணையதளம்"
    ,noResults: "தேடலுக்குப் பொருந்தும் சேவை எதுவும் இல்லை."
    ,loading: "ஏற்றப்படுகிறது..."
    ,aiMode: "AI முறை"
    ,settings: "அமைப்புகள்"
    ,searchingServices: "தொடர்புடைய அரசு சேவை தேடப்படுகிறது..."
    ,preparingAnswer: "உங்கள் பதில் தயாரிக்கப்படுகிறது..."
    ,voiceStart: "குரல் உள்ளீட்டைத் தொடங்கவும்"
    ,voiceStop: "பதிவை நிறுத்தவும்"
    ,voiceListening: "கேட்கிறது... நிறுத்த மைக்ரோஃபோனை மீண்டும் அழுத்தவும்."
    ,aiPlaceholder: "குடிநீர் இணைப்பு, சிட்டா, பிறப்புச் சான்றிதழ் பற்றி கேட்கவும்..."
    ,aiUnavailable: "AI சேவை தற்காலிகமாக கிடைக்கவில்லை. கிடைக்கும் சேவை தகவலைக் காட்ட முடியும்."
    ,readAnswer: "பதிலைச் சத்தமாகப் படிக்கவும்"
    ,stopReading: "படிப்பதை நிறுத்தவும்"
    ,signingIn: "உள்நுழைகிறது..."
    ,password: { show: "காட்டவும்", hide: "மறைக்கவும்" }
    ,vault: { unlock: "பாதுகாப்பான சேமிப்பகத்தைத் திறக்கவும்", create: "பாதுகாப்பான சேமிப்பக PIN-ஐ உருவாக்கவும்", enterLock: "பாதுகாக்கப்பட்ட தொகுதிகளைப் பார்க்க உங்கள் பூட்டை உள்ளிடவும்.", createPin: "உங்கள் சேமித்த விவரங்களைப் பாதுகாக்க PIN-ஐ அமைக்கவும்.", pin: "பாதுகாப்பக PIN", unlockButton: "திறக்கவும்" }
    ,common: { close: "மூடவும்", cancel: "ரத்து செய்" }
    ,modules: { profile: "சுயவிவரப் பணப்பை", accounts: "போர்டல் கணக்கு", documents: "ஆவணங்கள்", bookmarks: "சேமிக்கப்பட்ட சேவைகள்", recent: "சமீபத்தில் பார்வையிட்டவை" }
  }
};

const visibleTamil = {
  "All categories": "அனைத்து வகைகளும்", "All local bodies": "அனைத்து உள்ளாட்சி அமைப்புகளும்",
  "Search patta, property tax, water bill, birth certificate...": "பட்டா, சொத்து வரி, குடிநீர் கட்டணம், பிறப்புச் சான்றிதழ்... தேடவும்",
  "services": "சேவைகள்", "Select a service to read details and open the official website.": "விவரங்களைப் படித்து அதிகாரப்பூர்வ இணையதளத்தைத் திறக்க ஒரு சேவையைத் தேர்ந்தெடுக்கவும்.",
  "Official services indexed": "பட்டியலிடப்பட்ட அதிகாரப்பூர்வ சேவைகள்", "Gateway directory": "நுழைவாயில் அடைவு",
  "Categories": "வகைகள்", "All local-body areas": "அனைத்து உள்ளாட்சி பகுதிகளும்",
  "Official payment links": "அதிகாரப்பூர்வ கட்டண இணைப்புகள்", "Government portals only": "அரசு தளங்கள் மட்டும்",
  "Official application links": "அதிகாரப்பூர்வ விண்ணப்ப இணைப்புகள்", "No duplicate forms": "மறுபடியும் உள்ள படிவங்கள் இல்லை",
  "Main dashboard categories": "முதன்மை டாஷ்போர்டு வகைகள்", "View all": "அனைத்தையும் பார்க்க",
  "No service matched your search.": "தேடலுக்குப் பொருந்தும் சேவை எதுவும் இல்லை.",
  "Open official reference": "அதிகாரப்பூர்வ குறிப்பைத் திறக்க", "Official website": "அதிகாரப்பூர்வ இணையதளம்",
  "Details": "விவரங்கள்", "Save Profile Vault": "சுயவிவர சேமிப்பைச் சேமிக்க", "Copy details": "விவரங்களை நகலெடுக்க",
  "Download text copy": "உரை நகலைப் பதிவிறக்க", "Save portal note": "தளக் குறிப்பைச் சேமிக்க", "Saved portal notes": "சேமித்த தளக் குறிப்புகள்",
  "Open official login": "அதிகாரப்பூர்வ உள்நுழைவைத் திறக்க", "View": "பார்க்க", "Edit": "திருத்து", "Delete": "நீக்கு",
  "Document Vault": "ஆவண சேமிப்பு", "Official document storage": "அதிகாரப்பூர்வ ஆவண சேமிப்பு",
  "Open DigiLocker": "DigiLocker-ஐத் திறக்க", "Saved document checklist": "சேமித்த ஆவண சரிபார்ப்பு பட்டியல்",
  "No document checklist items saved yet.": "ஆவண சரிபார்ப்பு உருப்படிகள் இன்னும் சேமிக்கப்படவில்லை.",
  "No portal account notes saved yet.": "தளக் கணக்கு குறிப்புகள் இன்னும் சேமிக்கப்படவில்லை.",
  "No saved services yet.": "சேமித்த சேவைகள் இன்னும் இல்லை.", "No recently visited services yet.": "சமீபத்தில் பார்த்த சேவைகள் இன்னும் இல்லை.",
  "Feedback / Broken Link Complaint Box": "கருத்து / பிழை இணைப்பு புகார் பெட்டி", "Submit feedback": "கருத்தைச் சமர்ப்பிக்க",
  "My Broken Link Reports": "எனது பிழை இணைப்பு அறிக்கைகள்", "No broken-link reports submitted yet.": "பிழை இணைப்பு அறிக்கைகள் இன்னும் சமர்ப்பிக்கப்படவில்லை.",
  "Notifications": "அறிவிப்புகள்", "Security & Locks": "பாதுகாப்பு மற்றும் பூட்டுகள்", "Save Settings": "அமைப்புகளைச் சேமிக்க",
  "Lock Actions": "பூட்டு செயல்கள்", "Change Lock": "பூட்டை மாற்று", "Disable Lock": "பூட்டை முடக்கு",
  "Login": "உள்நுழை", "Signup": "பதிவு செய்", "Logout": "வெளியேறு", "Admin": "நிர்வாகம்",
  "Voice Search": "குரல் தேடல்", "AI Mode": "AI முறை", "Loading...": "ஏற்றப்படுகிறது...",
  "Service information last updated": "சேவை தகவல் கடைசியாக புதுப்பிக்கப்பட்டது",
  "Service information": "சேவை தகவல்", "Application steps": "விண்ணப்ப நடைமுறை", "Required Documents": "தேவையான ஆவணங்கள்",
  "Eligibility": "தகுதி", "Fee": "கட்டணம்", "Processing Time": "செயலாக்க நேரம்", "Department": "துறை",
  "Apply Online": "இணையவழியில் விண்ணப்பிக்க", "Online Form → Submit Offline": "இணையவழி படிவம் → நேரடியாகச் சமர்ப்பிக்க",
  "Information/Search Only": "தகவல் / தேடல் மட்டும்", "Offline/Office Visit": "நேரில் / அலுவலக வருகை",
  "Advertisement Permission": "விளம்பர அனுமதி", "Building Approval": "கட்டிட அனுமதி",
  "Garbage Collection Request & Tracking": "குப்பை சேகரிப்பு கோரிக்கை மற்றும் கண்காணிப்பு",
  "Mutation": "பட்டா மாற்றம்", "Property Name Transfer": "சொத்து பெயர் மாற்றம்"
};

Object.assign(visibleTamil, {
  "Search services": "சேவைகளைத் தேடவும்", "Select a service to read details and open the official website.": "விவரங்களைப் படித்து அதிகாரப்பூர்வ இணையதளத்தைத் திறக்க ஒரு சேவையைத் தேர்ந்தெடுக்கவும்.",
  "Citizen Profile Vault": "குடிமக்கள் சுயவிவர சேமிப்பு", "Official Portal Account Notes": "அதிகாரப்பூர்வ தளக் கணக்கு குறிப்புகள்", "Document Vault": "ஆவண சேமிப்பு",
  "Save reusable details for future applications. You can copy these while filling official websites.": "எதிர்கால விண்ணப்பங்களுக்காக மீண்டும் பயன்படுத்தக்கூடிய விவரங்களைச் சேமிக்கவும்.",
  "Save official portal URL, username and password hint. Real passwords and automatic logins are not stored or performed.": "அதிகாரப்பூர்வ தள URL, பயனர்பெயர் மற்றும் கடவுச்சொல் குறிப்பைச் சேமிக்கவும். உண்மையான கடவுச்சொற்கள் சேமிக்கப்படாது.",
  "Add PDFs, document files or images for your own reference. Official websites still require manual upload by the citizen.": "உங்கள் குறிப்புக்காக PDF, ஆவணங்கள் அல்லது படங்களைச் சேர்க்கவும். அதிகாரப்பூர்வ இணையதளங்களில் பதிவேற்றத்தை நீங்களே செய்ய வேண்டும்.",
  "Save Profile Vault": "சுயவிவர சேமிப்பைச் சேமிக்க", "Save portal note": "தளக் குறிப்பைச் சேமிக்க", "Save document note": "ஆவணக் குறிப்பைச் சேமிக்க",
  "Copy details": "விவரங்களை நகலெடுக்க", "Download text copy": "உரை நகலைப் பதிவிறக்க", "Copy document checklist": "ஆவணப் பட்டியலை நகலெடுக்க",
  "Full name": "முழுப் பெயர்", "Name in Tamil": "தமிழில் பெயர்", "Date of birth": "பிறந்த தேதி", "Gender": "பாலினம்", "Female": "பெண்", "Male": "ஆண்", "Other": "மற்றவை", "Phone": "தொலைபேசி", "Email": "மின்னஞ்சல்", "District": "மாவட்டம்", "Taluk": "வட்டம்", "Village / Town": "கிராமம் / நகரம்", "Local body": "உள்ளாட்சி அமைப்பு", "Pincode": "அஞ்சல் குறியீடு", "Occupation": "தொழில்", "Annual income": "ஆண்டு வருமானம்", "Save Changes": "மாற்றங்களைச் சேமிக்க", "Cancel": "ரத்து செய்",
  "Official portal name": "அதிகாரப்பூர்வ தளப் பெயர்", "Official URL": "அதிகாரப்பூர்வ URL", "Username / registered mobile / email": "பயனர்பெயர் / பதிவு செய்த கைபேசி / மின்னஞ்சல்", "Password hint only": "கடவுச்சொல் குறிப்பு மட்டும்", "Account status": "கணக்கு நிலை", "Not created": "உருவாக்கப்படவில்லை", "Created": "உருவாக்கப்பட்டது", "OTP required": "OTP தேவை", "Needs update": "புதுப்பிப்பு தேவை",
  "Document type": "ஆவண வகை", "Document number hint": "ஆவண எண் குறிப்பு", "File location note": "கோப்பு இருப்பிடக் குறிப்பு", "Issuing authority": "வழங்கிய அதிகாரம்", "Expiry date": "காலாவதி தேதி", "Upload PDF / image / document": "PDF / படம் / ஆவணத்தைப் பதிவேற்றவும்", "Expiry reminders": "காலாவதி நினைவூட்டல்கள்", "No expiry": "காலாவதி இல்லை", "Not saved": "சேமிக்கப்படவில்லை", "Reference:": "குறிப்பு:", "File:": "கோப்பு:", "File location:": "கோப்பு இருப்பிடம்:", "Authority:": "அதிகாரம்:", "Expiry:": "காலாவதி:",
  "Forgot Password": "கடவுச்சொல்லை மறந்துவிட்டீர்களா?", "Forgot Password?": "கடவுச்சொல்லை மறந்துவிட்டீர்களா?", "Confirm Password": "கடவுச்சொல்லை உறுதிப்படுத்தவும்", "Register with Google": "Google மூலம் பதிவு செய்", "Login with Google": "Google மூலம் உள்நுழை", "Show": "காட்டவும்", "Hide": "மறைக்கவும்", "Send Reset Link": "மீட்டமைப்பு இணைப்பை அனுப்பவும்", "Report Broken Link": "பிழையான இணைப்பைப் புகாரளிக்கவும்", "Submit": "சமர்ப்பிக்கவும்", "Message": "செய்தி", "Type": "வகை", "Broken Link": "பிழையான இணைப்பு", "Missing Service": "காணாமல் போன சேவை", "Wrong Details": "தவறான விவரங்கள்",
  "Unlock": "திறக்கவும்", "Vault PIN": "பாதுகாப்பக PIN", "Enter your vault PIN to view profile, accounts and documents.": "சுயவிவரம், கணக்குகள் மற்றும் ஆவணங்களைப் பார்க்க உங்கள் சேமிப்பக PIN-ஐ உள்ளிடவும்.", "Enter your lock to view protected modules.": "பாதுகாக்கப்பட்ட தொகுதிகளைப் பார்க்க உங்கள் பூட்டை உள்ளிடவும்.", "Documents": "ஆவணங்கள்", "Saved Services": "சேமிக்கப்பட்ட சேவைகள்", "Profile Wallet": "சுயவிவரப் பணப்பை", "Portal Account": "போர்டல் கணக்கு", "Recently Visited": "சமீபத்தில் பார்வையிட்டவை",
  "Lock status:": "பூட்டு நிலை:", "No lock": "பூட்டு இல்லை", "PIN saved": "PIN சேமிக்கப்பட்டது", "Pattern saved": "முறை சேமிக்கப்பட்டது", "Protected Modules": "பாதுகாக்கப்படும் தொகுதிகள்", "Lock Actions": "பூட்டு செயல்கள்", "Change your PIN/pattern, or disable the lock completely.": "உங்கள் PIN/முறையை மாற்றவும் அல்லது பூட்டை முழுமையாக முடக்கவும்.", "Change Lock": "பூட்டை மாற்று", "Set PIN": "PIN அமைக்கவும்", "Set Pattern": "முறையை அமைக்கவும்", "Unlock timeout (minutes)": "திறப்பு நேரம் (நிமிடங்கள்)", "Current status:": "தற்போதைய நிலை:", "Saved": "சேமிக்கப்பட்டது",
  "Bookmark": "புக்மார்க்", "Open official login": "அதிகாரப்பூர்வ உள்நுழைவைத் திறக்க", "Use official emergency channels directly. This gateway only displays reference links.": "அதிகாரப்பூர்வ அவசர வழிகளை நேரடியாகப் பயன்படுத்தவும். இந்த நுழைவாயில் குறிப்புத் தகவல்களை மட்டும் காட்டுகிறது.", "Feedback / Broken Link Complaint Box": "கருத்து / பிழையான இணைப்பு புகார் பெட்டி", "My Broken Link Reports": "எனது பிழையான இணைப்பு அறிக்கைகள்", "Open official reference": "அதிகாரப்பூர்வ குறிப்பைத் திறக்க"
});

Object.assign(visibleTamil, {
  "Profile Form Assist": "சுயவிவரப் படிவ உதவி",
  "Copy your saved details and document list while filling the official website.": "அதிகாரப்பூர்வ இணையதளத்தில் படிவத்தை நிரப்பும்போது, நீங்கள் சேமித்த விவரங்களையும் ஆவணப் பட்டியலையும் நகலெடுக்கவும்.",
  "Copy profile details": "சுயவிவர விவரங்களை நகலெடுக்கவும்",
  "Copy service + profile checklist": "சேவை + சுயவிவர சரிபார்ப்புப் பட்டியலை நகலெடுக்கவும்",
  "Share Service": "சேவையைப் பகிரவும்",
  "Report a broken link": "செயலிழந்த இணைப்பைப் புகாரளிக்கவும்",
  "Tell the administrator what is wrong with this service link.": "இந்த சேவை இணைப்பில் உள்ள பிரச்சினையை நிர்வாகியிடம் தெரிவிக்கவும்.",
  "What is wrong?": "என்ன பிரச்சினை?",
  "Submit Report": "புகாரைச் சமர்ப்பிக்கவும்",
  "Application link is not opening.": "விண்ணப்ப இணைப்பு திறக்கப்படவில்லை.",
  "Login to use Profile Vault. This stores only your reusable form-assist details.": "Profile Vault-ஐ பயன்படுத்த உள்நுழையவும். இது மீண்டும் பயன்படுத்தக்கூடிய படிவ உதவி விவரங்களை மட்டுமே சேமிக்கிறது.",
  "Citizen Profile Vault": "குடிமக்கள் சுயவிவர பாதுகாப்பகம்",
  "PIN protected": "PIN மூலம் பாதுகாக்கப்பட்டது",
  "Reusable form details": "மீண்டும் பயன்படுத்தக்கூடிய படிவ விவரங்கள்",
  "Extra details allowed": "கூடுதல் விவரங்களைச் சேர்க்கலாம்",
  "Manual official submission": "அதிகாரப்பூர்வமாக கைமுறையாகச் சமர்ப்பித்தல்",
  "Aadhaar last 4 digits only": "ஆதார் எண்ணின் கடைசி 4 இலக்கங்கள் மட்டும்",
  "Father / Mother / Guardian name": "தந்தை / தாய் / பாதுகாவலர் பெயர்",
  "Door number": "கதவு எண்",
  "Community / category": "சமூகம் / வகை",
  "Ration card hint": "குடும்ப அட்டை குறிப்பு",
  "Voter ID hint": "வாக்காளர் அடையாள அட்டை குறிப்பு",
  "Bank account hint": "வங்கி கணக்கு குறிப்பு",
  "Extra details you want to save": "நீங்கள் சேமிக்க விரும்பும் கூடுதல் விவரங்கள்",
  "Notes for yourself": "உங்களுக்கான குறிப்புகள்",
  "Last updated: Not saved yet": "கடைசியாகப் புதுப்பிக்கப்பட்டது: இன்னும் சேமிக்கப்படவில்லை",
  "Rural Local Bodies": "ஊரக உள்ளாட்சி அமைப்புகள்",
  "Urban Local Bodies": "நகர்ப்புற உள்ளாட்சி அமைப்புகள்",
  "Panchayat Union (Block)": "ஊராட்சி ஒன்றியம் (வட்டாரம்)",
  "Cantonment where applicable": "பொருந்தும் இடங்களில் கண்டோன்மென்ட்",
  "Use this only to report gateway directory issues, missing services or broken official links.": "இந்தப் பகுதியை அரசு சேவை அடைவு தொடர்பான சிக்கல்கள், காணாமல் போன சேவைகள் அல்லது செயலிழந்த அதிகாரப்பூர்வ இணைப்புகளைப் புகாரளிக்க மட்டும் பயன்படுத்தவும்.",
  "Feedback": "கருத்து",
  "Broken Link": "செயலிழந்த இணைப்பு",
  "Missing Service": "காணாமல் போன சேவை",
  "Wrong Details": "தவறான விவரங்கள்",
  "Related service": "தொடர்புடைய சேவை",
  "Explain the issue clearly": "பிரச்சினையைத் தெளிவாக விளக்கவும்",
  "Optional: service name": "விருப்பத்திற்கேற்ப: சேவை பெயர்",
  "These are your own submitted reports. Other users cannot see them.": "இவை நீங்கள் சமர்ப்பித்த அறிக்கைகள் மட்டுமே. மற்ற பயனர்கள் அவற்றைப் பார்க்க முடியாது.",
  "No broken-link reports submitted yet.": "செயலிழந்த இணைப்பு அறிக்கைகள் இன்னும் சமர்ப்பிக்கப்படவில்லை.",
  "Reported URL:": "புகாரளிக்கப்பட்ட URL:",
  "Submitted:": "சமர்ப்பிக்கப்பட்டது:",
  "pending": "நிலுவையில்",
  "resolved": "தீர்க்கப்பட்டது",
  "rejected": "நிராகரிக்கப்பட்டது",
  "Manage preferences": "விருப்பங்களை நிர்வகிக்கவும்",
  "Service updates, broken-link replies, and important alerts.": "சேவைப் புதுப்பிப்புகள், செயலிழந்த இணைப்பு தொடர்பான பதில்கள் மற்றும் முக்கியமான எச்சரிக்கைகள்.",
  "Service Updates": "சேவைப் புதுப்பிப்புகள்",
  "Broken-Link Report Updates": "செயலிழந்த இணைப்பு அறிக்கைப் புதுப்பிப்புகள்",
  "Important Service Alerts": "முக்கியமான சேவை எச்சரிக்கைகள்",
  "Security and Locks": "பாதுகாப்பு மற்றும் பூட்டுகள்",
  "Lock status: PIN saved": "பூட்டு நிலை: PIN சேமிக்கப்பட்டது",
  "Create a PIN or pattern, then choose which pages to protect.": "PIN அல்லது முறையை அமைத்து, பாதுகாக்க வேண்டிய பக்கங்களைத் தேர்ந்தெடுக்கவும்.",
  "Protected Modules": "பாதுகாக்கப்படும் தொகுதிகள்",
  "These pages will ask for PIN / pattern after you save settings (only if a lock is already saved).": "அமைப்புகளைச் சேமித்த பிறகு, இந்தப் பக்கங்களைத் திறக்க PIN / முறை கேட்கப்படும் (ஏற்கனவே பூட்டு சேமிக்கப்பட்டிருந்தால் மட்டும்).",
  "Profile Wallet": "சுயவிவரப் பணப்பை",
  "Portal Account": "போர்டல் கணக்கு",
  "Recently Visited": "சமீபத்தில் பார்வையிட்டவை",
  "Change your PIN/pattern, or disable the lock completely.": "உங்கள் PIN / முறையை மாற்றவும் அல்லது பூட்டை முழுமையாக முடக்கவும்.",
  "Change Lock": "பூட்டை மாற்றவும்",
  "Disable Lock": "பூட்டை முடக்கவும்",
  "Login with Google": "Google மூலம் உள்நுழையவும்",
  "Register with Google": "Google மூலம் பதிவு செய்யவும்",
  "Forgot Password": "கடவுச்சொல்லை மறந்துவிட்டீர்களா?",
  "We will send a secure reset link if the account exists.": "கணக்கு இருந்தால் பாதுகாப்பான மீட்டமைப்பு இணைப்பை அனுப்புவோம்.",
  "Your name": "உங்கள் பெயர்",
  "At least 6 characters": "குறைந்தது 6 எழுத்துகள்",
  "Re-enter password": "கடவுச்சொல்லை மீண்டும் உள்ளிடவும்",
  "Save": "சேமிக்கவும்",
  "Close": "மூடவும்",
  "Back": "பின்னால்",
  "Loading TN Local Government Services...": "தமிழ்நாடு உள்ளாட்சி சேவைகள் ஏற்றப்படுகின்றன...",
  "Unable to load services": "சேவைகளை ஏற்ற முடியவில்லை",
  "Please check your connection and try again.": "உங்கள் இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
  "Retry": "மீண்டும் முயற்சிக்கவும்",
  "Mic is off.": "மைக்ரோஃபோன் அணைக்கப்பட்டுள்ளது.",
  "Listening...": "கேட்கிறது...",
  "Could not hear clearly. Please try again.": "தெளிவாகக் கேட்கவில்லை. மீண்டும் முயற்சிக்கவும்.",
  "Turn the microphone on, speak a service name, and the search box will update automatically.": "மைக்ரோஃபோனை இயக்கி சேவை பெயரைப் பேசவும்; தேடல் பெட்டி தானாகப் புதுப்பிக்கப்படும்.",
  "🎤 Mic On": "🎤 மைக் இயக்கு",
  "🎤 Mic Off": "🎤 மைக் அணை",
  "Off": "அணை",
  "Dot 1": "புள்ளி 1", "Dot 2": "புள்ளி 2", "Dot 3": "புள்ளி 3", "Dot 4": "புள்ளி 4", "Dot 5": "புள்ளி 5", "Dot 6": "புள்ளி 6", "Dot 7": "புள்ளி 7", "Dot 8": "புள்ளி 8", "Dot 9": "புள்ளி 9"
});

Object.assign(visibleTamil, {
  "Access saved services and secure vault.": "சேமித்த சேவைகள் மற்றும் பாதுகாப்பான சேமிப்பகத்தை அணுகவும்.",
  "Create one unique account with your email.": "உங்கள் மின்னஞ்சலைப் பயன்படுத்தி ஒரு தனிப்பட்ட கணக்கை உருவாக்கவும்.",
  "Email / Username": "மின்னஞ்சல் / பயனர்பெயர்",
  "Password": "கடவுச்சொல்",
  "Confirm Password": "கடவுச்சொல்லை உறுதிப்படுத்தவும்",
  "Forgot Password?": "கடவுச்சொல்லை மறந்துவிட்டீர்களா?",
  "Your name": "உங்கள் பெயர்",
  "name@example.com": "name@example.com",
  "Re-enter password": "கடவுச்சொல்லை மீண்டும் உள்ளிடவும்",
  "Register": "பதிவு செய்",
  "Signup": "பதிவு செய்",
  "Login": "உள்நுழை",
  "Sign in": "உள்நுழை",
  "Email": "மின்னஞ்சல்",
  "Name": "பெயர்",
  "Required field": "இந்தப் புலம் தேவை",
  "Invalid email": "தவறான மின்னஞ்சல்",
  "Invalid password": "தவறான கடவுச்சொல்",
  "Passwords do not match": "கடவுச்சொற்கள் பொருந்தவில்லை",
  "Password mismatch": "கடவுச்சொற்கள் பொருந்தவில்லை",
  "Create Secure Vault PIN": "பாதுகாப்பான சேமிப்பக PIN-ஐ உருவாக்கவும்",
  "Unlock Secure Vault": "பாதுகாப்பான சேமிப்பகத்தைத் திறக்கவும்",
  "Enter your vault PIN to view or edit secure details.": "பாதுகாப்பான விவரங்களைப் பார்க்க அல்லது திருத்த உங்கள் சேமிப்பக PIN-ஐ உள்ளிடவும்.",
  "Enter current PIN": "தற்போதைய PIN-ஐ உள்ளிடவும்",
  "Enter new PIN (min 4 digits)": "புதிய PIN-ஐ உள்ளிடவும் (குறைந்தது 4 இலக்கங்கள்)",
  "Re-enter new PIN": "புதிய PIN-ஐ மீண்டும் உள்ளிடவும்",
  "Save PIN": "PIN-ஐச் சேமிக்கவும்",
  "Save Pattern": "முறையைச் சேமிக்கவும்",
  "Current credential is required": "தற்போதைய பாதுகாப்பு குறியீடு தேவை",
  "Incorrect PIN": "தவறான PIN",
  "Incorrect pattern": "தவறான முறை",
  "PIN must be at least 4 digits": "PIN குறைந்தது 4 இலக்கங்கள் இருக்க வேண்டும்",
  "PIN and Confirm PIN do not match": "PIN மற்றும் உறுதிப்படுத்தல் PIN பொருந்தவில்லை",
  "Pattern must use at least 4 dots": "முறை குறைந்தது 4 புள்ளிகளைப் பயன்படுத்த வேண்டும்",
  "Pattern and Confirm Pattern do not match": "முறை மற்றும் உறுதிப்படுத்தல் முறை பொருந்தவில்லை",
  "Security saved": "பாதுகாப்பு சேமிக்கப்பட்டது",
  "PIN saved": "PIN சேமிக்கப்பட்டது",
  "Pattern saved": "முறை சேமிக்கப்பட்டது",
  "Lock disabled": "பூட்டு முடக்கப்பட்டது",
  "No lock is configured": "எந்தப் பூட்டும் அமைக்கப்படவில்லை",
  "Set a PIN or Pattern first, then save protected modules.": "முதலில் PIN அல்லது முறையை அமைத்து, பின்னர் பாதுகாக்கப்படும் தொகுதிகளைச் சேமிக்கவும்.",
  "Settings saved": "அமைப்புகள் சேமிக்கப்பட்டன",
  "Current credential is required to disable lock": "பூட்டை முடக்க தற்போதைய பாதுகாப்பு குறியீடு தேவை",
  "Logged in": "உள்நுழைவு வெற்றிகரமாக முடிந்தது",
  "Logged out": "வெளியேறப்பட்டது",
  "Registered. You can login now.": "பதிவு முடிந்தது. இப்போது உள்நுழையலாம்.",
  "Saving...": "சேமிக்கப்படுகிறது...",
  "Service saved": "சேவை சேமிக்கப்பட்டது",
  "Service removed": "சேவை நீக்கப்பட்டது",
  "Service checklist and profile copied": "சேவை சரிபார்ப்புப் பட்டியல் மற்றும் சுயவிவரம் நகலெடுக்கப்பட்டது",
  "Profile details copied": "சுயவிவர விவரங்கள் நகலெடுக்கப்பட்டன",
  "Document checklist copied": "ஆவண சரிபார்ப்புப் பட்டியல் நகலெடுக்கப்பட்டது",
  "Clipboard access was blocked.": "நகலெடுப்பதற்கான அனுமதி மறுக்கப்பட்டது.",
  "Clipboard access was blocked. Open Profile Vault and copy manually.": "நகலெடுப்பதற்கான அனுமதி மறுக்கப்பட்டது. Profile Vault-ஐத் திறந்து கைமுறையாக நகலெடுக்கவும்.",
  "Service link copied": "சேவை இணைப்பு நகலெடுக்கப்பட்டது",
  "Browser notifications are not supported.": "இந்த உலாவியில் அறிவிப்புகள் ஆதரிக்கப்படவில்லை.",
  "Notification permission was not granted.": "அறிவிப்பு அனுமதி வழங்கப்படவில்லை.",
  "Voice search is not supported in this browser.": "இந்த உலாவியில் குரல் தேடல் ஆதரிக்கப்படவில்லை.",
  "Voice input is not supported in this browser.": "இந்த உலாவியில் குரல் உள்ளீடு ஆதரிக்கப்படவில்லை.",
  "No QR code found.": "QR குறியீடு எதுவும் கிடைக்கவில்லை.",
  "Document preview": "ஆவண முன்னோட்டம்",
  "Edit Portal Note": "தளக் குறிப்பைத் திருத்தவும்",
  "View Portal Note": "தளக் குறிப்பைப் பார்க்கவும்",
  "Edit and save the saved portal account note.": "சேமித்த தளக் கணக்குக் குறிப்பைத் திருத்தி சேமிக்கவும்.",
  "Review the saved portal account note.": "சேமித்த தளக் கணக்குக் குறிப்பைப் பார்க்கவும்.",
  "Edit Document": "ஆவணத்தைத் திருத்தவும்",
  "View Document": "ஆவணத்தைப் பார்க்கவும்",
  "Edit and save the document details.": "ஆவண விவரங்களைத் திருத்தி சேமிக்கவும்.",
  "View the uploaded file and saved details.": "பதிவேற்றிய கோப்பையும் சேமித்த விவரங்களையும் பார்க்கவும்.",
  "Portal note deleted": "தளக் குறிப்பு நீக்கப்பட்டது",
  "Document note deleted": "ஆவணக் குறிப்பு நீக்கப்பட்டது",
  "No data available": "தகவல் எதுவும் கிடைக்கவில்லை",
  "Service not found.": "சேவை கிடைக்கவில்லை.",
  "Access denied": "அணுகல் மறுக்கப்பட்டது",
  "Session expired": "அமர்வு காலாவதியானது",
  "Please login": "தயவுசெய்து உள்நுழையவும்",
  "Something went wrong": "ஏதோ தவறு ஏற்பட்டது",
  "Network error": "பிணையப் பிழை",
  "Try again": "மீண்டும் முயற்சிக்கவும்"
});

Object.assign(visibleTamil, {
  "Signed-in account": "உள்நுழைந்த கணக்கு",
  "Gateway user": "நுழைவாயில் பயனர்",
  "Select": "தேர்ந்தெடுக்கவும்",
  "Do not store full Aadhaar number here": "முழு ஆதார் எண்ணை இங்கே சேமிக்க வேண்டாம்",
  "Add any extra reusable application detail": "மீண்டும் பயன்படுத்தக்கூடிய கூடுதல் விண்ணப்ப விவரத்தைச் சேர்க்கவும்",
  "Example: document numbers to remember, not sensitive passwords": "எடுத்துக்காட்டு: நினைவில் வைக்க வேண்டிய ஆவண எண்கள்; பாதுகாப்பான கடவுச்சொற்கள் அல்ல",
  "Example: account created with mobile number ending 3210": "எடுத்துக்காட்டு: 3210 என முடியும் கைபேசி எண்ணில் உருவாக்கிய கணக்கு",
  "Never enter the real password": "உண்மையான கடவுச்சொல்லை உள்ளிட வேண்டாம்",
  "Username:": "பயனர்பெயர்:",
  "Password hint:": "கடவுச்சொல் குறிப்பு:",
  "Not saved": "சேமிக்கப்படவில்லை",
  "No file uploaded": "கோப்பு பதிவேற்றப்படவில்லை",
  "PDF / image / DOC support": "PDF / படம் / DOC ஆதரவு",
  "5 MB max file": "அதிகபட்ச கோப்பு அளவு 5 MB",
  "Manual official upload": "அதிகாரப்பூர்வமாக கைமுறையாகப் பதிவேற்றம்",
  "Open DigiLocker": "DigiLocker-ஐத் திறக்கவும்",
  "Your government documents are handled securely through the official DigiLocker service. You will sign in directly on DigiLocker, and this gateway does not store your DigiLocker password or OTP.": "உங்கள் அரசு ஆவணங்கள் அதிகாரப்பூர்வ DigiLocker சேவை மூலம் பாதுகாப்பாகக் கையாளப்படுகின்றன. DigiLocker-ல் நேரடியாக உள்நுழைய வேண்டும்; இந்த நுழைவாயில் உங்கள் DigiLocker கடவுச்சொல் அல்லது OTP-ஐ சேமிக்காது.",
  "Access your documents through the official DigiLocker website and return here when you are done.": "அதிகாரப்பூர்வ DigiLocker இணையதளம் மூலம் உங்கள் ஆவணங்களை அணுகி முடித்ததும் இங்கே திரும்பவும்.",
  "Expiry reminders": "காலாவதி நினைவூட்டல்கள்",
  "Saved document checklist": "சேமித்த ஆவண சரிபார்ப்புப் பட்டியல்",
  "Save document note": "ஆவணக் குறிப்பைச் சேமிக்கவும்",
  "Save portal note": "தளக் குறிப்பைச் சேமிக்கவும்",
  "Login to save official portal account notes. Passwords are not stored.": "அதிகாரப்பூர்வ தளக் கணக்கு குறிப்புகளைச் சேமிக்க உள்நுழையவும். கடவுச்சொற்கள் சேமிக்கப்படாது.",
  "Login to save document checklist notes.": "ஆவண சரிபார்ப்புப் பட்டியல் குறிப்புகளைச் சேமிக்க உள்நுழையவும்.",
  "Login to keep a local recently visited list.": "சமீபத்தில் பார்த்த பட்டியலை வைத்திருக்க உள்நுழையவும்.",
  "No document checklist items saved yet.": "ஆவண சரிபார்ப்புப் பட்டியல் உருப்படிகள் இன்னும் சேமிக்கப்படவில்லை.",
  "No portal account notes saved yet.": "தளக் கணக்கு குறிப்புகள் இன்னும் சேமிக்கப்படவில்லை.",
  "No recently visited services yet.": "சமீபத்தில் பார்த்த சேவைகள் இன்னும் இல்லை.",
  "has reached its expiry date.": "காலாவதி தேதியை அடைந்துள்ளது.",
  "will expire in": "இன்னும் காலாவதியாகும்",
  "days.": "நாட்களில்.",
  "day.": "நாளில்.",
  "Service": "சேவை",
  "Not recorded": "பதிவு செய்யப்படவில்லை",
  "Report updated.": "அறிக்கை புதுப்பிக்கப்பட்டது.",
  "Select a service first.": "முதலில் ஒரு சேவையைத் தேர்ந்தெடுக்கவும்.",
  "URL format looks valid.": "URL வடிவம் சரியாக உள்ளது.",
  "Invalid URL format.": "தவறான URL வடிவம்.",
  "Unable to load admin dashboard.": "நிர்வாகி டாஷ்போர்டை ஏற்ற முடியவில்லை.",
  "Unable to load broken-link reports.": "செயலிழந்த இணைப்பு அறிக்கைகளை ஏற்ற முடியவில்லை.",
  "Unable to save report.": "அறிக்கையைச் சேமிக்க முடியவில்லை.",
  "Unable to delete service.": "சேவையை நீக்க முடியவில்லை.",
  "Unable to save changes.": "மாற்றங்களைச் சேமிக்க முடியவில்லை.",
  "Security & Locks": "பாதுகாப்பு மற்றும் பூட்டுகள்",
  "Connect the dots": "புள்ளிகளை இணைக்கவும்",
  "Clear pattern": "முறையை அழிக்கவும்",
  "New PIN": "புதிய PIN",
  "Confirm PIN": "PIN-ஐ உறுதிப்படுத்தவும்",
  "New Pattern": "புதிய முறை",
  "Confirm Pattern": "முறையை உறுதிப்படுத்தவும்",
  "Current PIN / Pattern": "தற்போதைய PIN / முறை",
  "Lock method": "பூட்டு முறை",
  "No Lock": "பூட்டு இல்லை",
  "PIN Lock": "PIN பூட்டு",
  "Pattern Lock": "முறை பூட்டு",
  "Protected pages": "பாதுகாக்கப்படும் பக்கங்கள்",
  "Unlock timeout": "திறப்பு நேரம்",
  "Save Settings": "அமைப்புகளைச் சேமிக்கவும்",
  "Manage preferences": "விருப்பங்களை நிர்வகிக்கவும்",
  "Settings saved successfully.": "அமைப்புகள் வெற்றிகரமாகச் சேமிக்கப்பட்டன."
});

const titleMap = {
  dashboard: ["Dashboard", "டாஷ்போர்டு"],
  directory: ["Service Directory", "சேவை அடைவு"],
  profile: ["Profile Vault", "சுயவிவர சேமிப்பு"],
  accounts: ["Official Portal Accounts", "அதிகாரப்பூர்வ தள கணக்குகள்"],
  documents: ["Document Checklist", "ஆவண சரிபார்ப்பு பட்டியல்"],
  bookmarks: ["Saved Services", "சேமித்த சேவைகள்"],
  recent: ["Recently Visited Services", "சமீபத்தில் பார்த்த சேவைகள்"],
  localBodies: ["Local Government Structure", "உள்ளாட்சி அமைப்பு"],
  emergency: ["Emergency Services", "அவசர சேவைகள்"],
  feedback: ["Feedback and Broken Links", "கருத்து மற்றும் பிழை இணைப்புகள்"]
};
titleMap.settings = ["Settings", "அமைப்புகள்"];

function t(key, variables = {}) {
  const lookup = source => String(key).split(".").reduce((value, part) => value?.[part], source);
  let value = lookup(i18n[state.lang]);
  if (!value) {
    if (state.lang === "ta") {
      console.warn(`Missing Tamil translation: ${key}`);
      value = "தகவல்";
    } else {
      value = lookup(i18n.en) || key;
    }
  }
  Object.entries(variables).forEach(([name, replacement]) => { value = value.replaceAll(`{${name}}`, String(replacement)); });
  return value;
}

function validateTranslations() {
  const missingTamil = Object.keys(i18n.en).filter(key => !i18n.ta[key] || !String(i18n.ta[key]).trim());
  if (missingTamil.length) console.warn("Missing Tamil translation keys:", missingTamil);
  return missingTamil;
}

function updatePasswordToggle(button) {
  if (!button) return;
  const input = document.getElementById(button.dataset.togglePassword);
  if (!input) return;
  const label = t(input.type === "password" ? "password.show" : "password.hide");
  button.textContent = label;
  button.title = label;
  button.setAttribute("aria-label", label);
}

function applyVaultLanguage() {
  const dialog = document.getElementById("vaultDialog");
  if (!dialog) return;
  const settings = getSettings();
  if (dialog.open) {
    const title = document.getElementById("vaultTitle");
    const sub = document.getElementById("vaultSub");
    if (title) title.textContent = settings.security?.configured ? t("vault.unlock") : t("vault.create");
    if (sub) sub.textContent = settings.security?.configured ? t("vault.enterLock") : t("vault.createPin");
  }
  const label = dialog.querySelector("label");
  if (label) label.firstChild.textContent = t("vault.pin");
  const unlockButton = document.getElementById("unlockVaultButton");
  if (unlockButton) unlockButton.textContent = t("vault.unlockButton");
  dialog.querySelectorAll("[data-toggle-password]").forEach(updatePasswordToggle);
}

function translateRenderedUi() {
  const tamilToEnglish = Object.fromEntries(Object.entries(visibleTamil).map(([english, tamil]) => [tamil, english]));
  const translate = value => {
    if (state.lang === "en" && tamilToEnglish[value]) return tamilToEnglish[value];
    if (state.lang !== "ta") return value;
    if (visibleTamil[value]) return visibleTamil[value];
    let match = value.match(/^(\d+) services$/);
    if (match) return `${match[1]} சேவைகள்`;
    match = value.match(/^Last updated:\s*(.+)$/);
    if (match) return `கடைசியாக புதுப்பிக்கப்பட்டது: ${match[1]}`;
    match = value.match(/^Service information last updated:\s*(.+)$/);
    if (match) return `சேவை தகவல் கடைசியாக புதுப்பிக்கப்பட்டது: ${match[1]}`;
    match = value.match(/^Lock status:\s*(.+)$/);
    if (match) return `பூட்டு நிலை: ${translate(match[1])}`;
    match = value.match(/^Current status:\s*(.+)$/);
    if (match) return `தற்போதைய நிலை: ${translate(match[1])}`;
    match = value.match(/^Last updated:\s*(.+)$/);
    if (match) return `கடைசியாகப் புதுப்பிக்கப்பட்டது: ${translate(match[1])}`;
    match = value.match(/^Service information last updated:\s*(.+)$/);
    if (match) return `சேவை தகவல் கடைசியாகப் புதுப்பிக்கப்பட்டது: ${translate(match[1])}`;
    return value;
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    const value = node.nodeValue.trim();
    if (value) {
      const translated = translate(value);
      if (translated !== value) node.nodeValue = node.nodeValue.replace(value, translated);
    }
  });
  document.querySelectorAll("input[placeholder], textarea[placeholder], [title], [aria-label], [alt]").forEach(el => {
    ["placeholder", "title", "aria-label", "alt"].forEach(attr => {
      if (el.hasAttribute(attr)) {
        const current = el.getAttribute(attr);
        const translated = translate(current);
        if (translated !== current) el.setAttribute(attr, translated);
      }
    });
  });
}

function auditVisibleEnglishText() {
  if (state.lang !== "ta") return [];
  const ignored = /^(https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$|\d+[\d\s()+-]*$)/;
  const found = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const value = node.nodeValue.trim();
    if (!value || ignored.test(value) || node.parentElement?.closest("script,style,[hidden],input,textarea")) continue;
    if (/[A-Za-z]{3,}/.test(value) && !found.includes(value)) found.push(value);
  }
  if (found.length) console.warn("Visible English text in Tamil mode:", found);
  return found;
}

window.validateTranslations = validateTranslations;
window.auditVisibleEnglishText = auditVisibleEnglishText;
validateTranslations();

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[ch]));
}

async function api(path, options = {}) {
  const method = String(options.method || "GET").toUpperCase();
  const dedupeKey = options.dedupeKey || (method === "GET" ? "" : `${method}:${path}`);
  if (dedupeKey && pendingRequests.has(dedupeKey)) return pendingRequests.get(dedupeKey);
  const request = (async () => {
    const res = await fetch(path, {
      credentials: "same-origin",
      ...options,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) }
    });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.error || "Request failed");
    return payload;
  })();
  if (!dedupeKey) return request;
  pendingRequests.set(dedupeKey, request);
  try {
    return await request;
  } finally {
    if (pendingRequests.get(dedupeKey) === request) pendingRequests.delete(dedupeKey);
  }
}

async function load() {
  if (state.bootstrapPromise) return state.bootstrapPromise;
  const stateEl = document.getElementById("bootstrapState");
  const errorEl = stateEl?.querySelector(".bootstrap-error");
  if (stateEl) stateEl.hidden = false;
  if (errorEl) errorEl.hidden = true;

  state.bootstrapPromise = (async () => {
    try {
      const previousUserId = state.data.user?.id || null;
      const nextData = await api("/api/bootstrap");
      if (previousUserId && previousUserId !== (nextData.user?.id || null)) {
        clearPrivateSessionState(false);
      }
      state.data = nextData;
      applyPreferences();
      render();
      handleAuthParams();
      if (stateEl) stateEl.hidden = true;
    } catch (err) {
      if (stateEl) stateEl.hidden = false;
      if (errorEl) errorEl.hidden = false;
      const spinner = stateEl?.querySelector(".bootstrap-spinner");
      const title = stateEl?.querySelector(".bootstrap-card strong");
      const text = stateEl?.querySelector(".bootstrap-card > p");
      if (spinner) spinner.hidden = true;
      if (title) title.textContent = "Unable to load services";
      if (text) text.textContent = "Please check your connection and try again.";
      throw err;
    } finally {
      state.bootstrapPromise = null;
    }
  })();

  return state.bootstrapPromise;
}

async function refreshPrivateData() {
  const nextData = await api("/api/bootstrap/private");
  state.data = { ...state.data, ...nextData, services: state.data.services };
  applyPreferences();
  render();
  return state.data;
}

function handleAuthParams() {
  const params = new URLSearchParams(window.location.search);
  const auth = params.get("auth");
  if (!auth) return;
  const messages = {
    google_success: "Google sign-in successful.",
    google_missing: "Google sign-in is not configured yet.",
    google_cancelled: "Google sign-in was cancelled.",
    google_invalid: "Google sign-in could not be completed.",
    google_invalid_state: "Google sign-in request expired or was invalid.",
    google_state_expired: "Google sign-in request expired.",
    google_failed: "Google sign-in is temporarily unavailable.",
    google_missing_email: "Google account did not return a verified email.",
    google_exists: "An account already exists for this Google email. Please use Login with Google.",
    google_unregistered: "No account exists for this Google email. Please register first.",
  };
  if (messages[auth]) toast(messages[auth]);
  window.history.replaceState({}, document.title, window.location.pathname);
}

function applyPreferences() {
  document.body.classList.toggle("dark", state.dark);
  document.documentElement.lang = state.lang === "ta" ? "ta" : "en";
  document.getElementById("languageToggle").checked = state.lang === "ta";
  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  document.getElementById("pageTitle").textContent = currentTitle();
  translateRenderedUi();
  document.querySelectorAll("[data-toggle-password]").forEach(updatePasswordToggle);
  document.querySelectorAll("[data-ai-speak]").forEach(button => {
    const label = button.classList.contains("is-speaking") ? t("stopReading") : t("readAnswer");
    button.title = label;
    button.setAttribute("aria-label", label);
  });
  applyVaultLanguage();
}

function currentTitle() {
  const pair = titleMap[state.view] || titleMap.dashboard;
  return state.lang === "ta" ? pair[1] : pair[0];
}

function setView(view) {
  const protectedViews = getProtectedViews();
  if (protectedViews.includes(view) && state.data.user && !isViewUnlocked(view)) {
    state.pendingVaultView = view;
    openVault();
    return;
  }
  state.view = view;
  if (protectedViews.includes(view)) state.vaultAccessView = "";
  document.querySelectorAll(".view").forEach(el => el.classList.toggle("active", el.id === view));
  document.querySelectorAll(".nav button").forEach(btn => btn.classList.toggle("active", btn.dataset.view === view));
  applyPreferences();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function render() {
  const user = state.data.user;

  document.getElementById("loginOpen").hidden = !!user;
  document.getElementById("signupOpen").hidden = !!user;
  document.getElementById("logoutButton").hidden = !user;

  renderDashboard();
  renderDirectory();
  renderCategoryFilter();
  renderProfile();
  renderAccounts();
  renderDocuments();
  renderBookmarks();
  renderRecent();
  renderLocalBodies();
  renderEmergency();
  renderFeedback();
  renderSettings();

  setView(state.view);
  clearTransientSensitiveState();
}

function getSettings() {
  const raw = state.data.settings || {};
  const security = raw.security || {};

  // Support both nested (correct) and old flat shapes
  const lockMethod =
    security.lock_method ||
    raw.lock_method ||
    "none";

  const modules = Array.isArray(security.protected_modules)
    ? security.protected_modules
    : Array.isArray(raw.protected_modules)
      ? raw.protected_modules
      : [];

  const configured = Boolean(
    security.configured ??
    state.data.vaultConfigured ??
    (lockMethod === "pin" || lockMethod === "pattern")
  );

  return {
    notifications: raw.notifications || {
      service_updates: raw.notification_service_updates ?? true,
      broken_link_updates: raw.notification_broken_link_updates ?? true,
      important_alerts: raw.notification_important_alerts ?? true,
    },
    security: {
      lock_method: lockMethod,
      protected_modules: modules,
      unlock_timeout_minutes: Number(
        security.unlock_timeout_minutes ||
        raw.unlock_timeout_minutes ||
        20
      ),
      configured,
      vault_unlocked: Boolean(
        security.vault_unlocked ?? state.data.vaultUnlocked
      ),
    },
  };
}

function getProtectedViews() {
  const settings = getSettings();
  return Array.isArray(settings.security?.protected_modules)
    ? settings.security.protected_modules
    : [];
}

function isViewUnlocked(view) {
  const settings = getSettings();
  if (!getProtectedViews().includes(view)) return true;
  if (!settings.security?.configured) return true;
  if (settings.security?.vault_unlocked) return true;
  return state.vaultAccessView === view;
}

function renderCategoryFilter() {
  const select = document.getElementById("categoryFilter");
  if (!select) return;
  const selected = state.directoryFilters.category || "";

  select.innerHTML = `
    <option value="">All categories</option>
    ${(state.data.categories || []).map(c => `<option value="${esc(c.id)}">${esc(categoryName(c))}</option>`).join("")}
  `;

  select.value = selected;
}
function categoryName(category) {
  if (state.lang !== "ta") return category.name;
  return category.ta || tamilCategory(category.id || category.name) || category.name;
}

function localBodyName(value) {
  if (state.lang !== "ta") return value;
  return ({
    "Village Panchayat": "கிராம ஊராட்சி", "Panchayat Union (Block)": "ஊராட்சி ஒன்றியம் (வட்டாரம்)",
    "District Panchayat": "மாவட்ட ஊராட்சி", "Town Panchayat": "பேரூராட்சி", "Municipality": "நகராட்சி",
    "Municipal Corporation": "மாநகராட்சி", "Cantonment where applicable": "தேவைப்படும் இடங்களில் கண்டோன்மென்ட்"
  })[value] || value;
}

function getCategory(id) {
  return (state.data.categories || []).find(c => c.id === id) || { name: id, ta: id, description: "" };
}

function stat(label, value, note) {
  return `<div class="stat"><span>${esc(label)}</span><strong>${esc(value)}</strong><span>${esc(note || "")}</span></div>`;
}

function serviceLabelIcon(label) {
  const text = String(label || "").toLowerCase();
  if (text.includes("apply online")) return "🟢";
  if (text.includes("online form")) return "🟡";
  if (text.includes("information/search only")) return "🔵";
  if (text.includes("offline/office visit")) return "🟠";
  return "•";
}

function serviceLabelLine(service) {
  const label = service.service_label || "";
  if (!label) return "";
  const translated = state.lang === "ta" ? ({
    "Apply Online": "இணையவழியில் விண்ணப்பிக்கவும்",
    "Online Form → Submit Offline": "ஆன்லைன் படிவம் → அலுவலகத்தில் சமர்ப்பிக்கவும்",
    "Information/Search Only": "தகவல் / தேடல் மட்டும்",
    "Offline/Office Visit": "நேரில் அலுவலகத்தை அணுகவும்"
  })[label] || label : label;
  const color = service.service_label_color || "green";
  return `<p class="service-label service-label-${esc(color)}">${esc(translated)}</p>`;
}

function localizedService(service, field, fallback = "") {
  if (state.lang !== "ta") return service?.[field] || fallback;
  const tamilField = `${field}_ta`;
  if (service?.[tamilField]) return service[tamilField];
  if (field === "name") return tamilServiceName(service?.name) || fallback;
  if (field === "description") {
    const name = tamilServiceName(service?.name) || "இந்த சேவை";
    const category = tamilCategory(service?.category);
    return `${name} தொடர்பான அதிகாரப்பூர்வ தகவல் மற்றும் வழிகாட்டுதல். ${category ? `${category} பிரிவில் ` : ""}சேவை கிடைக்கும் தன்மை மற்றும் நடைமுறை தொடர்பான தற்போதைய விவரங்களுக்கு அதிகாரப்பூர்வ இணையதளத்தைப் பார்க்கவும்.`;
  }
  if (field === "category") return tamilCategory(service?.category) || fallback;
  if (field === "department") return service?.department ? "தொடர்புடைய அரசு துறை மற்றும் உள்ளாட்சி அலுவலகம்." : fallback;
  if (field === "status") return tamilStatus(service?.status) || fallback;
  if (field === "eligibility") return service?.eligibility ? "இந்த சேவைக்கான தகுதி விவரங்களுக்கு அதிகாரப்பூர்வ இணையதளத்தைப் பார்க்கவும்." : fallback;
  if (field === "required_documents") return service?.required_documents ? "தேவையான ஆவணங்களின் தற்போதைய பட்டியலுக்கு அதிகாரப்பூர்வ இணையதளத்தைப் பார்க்கவும்." : fallback;
  if (field === "application_steps") return service?.application_steps ? "அதிகாரப்பூர்வ இணையதளத்தில் உள்ள விண்ணப்ப வழிமுறைகளைப் பின்பற்றவும்." : fallback;
  if (field === "processing_time") return service?.processing_time ? "செயலாக்க நேரம் அதிகாரப்பூர்வ துறையைப் பொறுத்தது." : fallback;
  if (field === "fee") return service?.fee ? "கட்டண விவரங்களுக்கு அதிகாரப்பூர்வ இணையதளத்தைப் பார்க்கவும்." : fallback;
  return visibleTamil[service?.[field]] || (service?.[field] ? "தகவல் அதிகாரப்பூர்வ இணையதளத்தில் கிடைக்கிறது." : fallback);
}

const tamilServiceWords = {
  advertisement: "விளம்பர", permission: "அனுமதி", building: "கட்டிட", approval: "அனுமதி", plan: "வரைபட", completion: "நிறைவு", license: "உரிமம்", licence: "உரிமம்", temporary: "தற்காலிக", construction: "கட்டுமான", demolition: "இடிப்பு", hoarding: "விளம்பரப் பலகை", layout: "மனைப்பிரிவு", occupancy: "பயன்பாட்டு", road: "சாலை", cutting: "வெட்டும்", cell: "கைபேசி", tower: "கோபுர", garbage: "குப்பை", collection: "சேகரிப்பு", request: "கோரிக்கை", tracking: "கண்காணிப்பு", mutation: "மாற்றம்", property: "சொத்து", name: "பெயர்", transfer: "மாற்றம்", sewer: "கழிவுநீர்", sewerage: "கழிவுநீர்", street: "தெரு", vendor: "விற்பனையாளர்", tax: "வரி", assessment: "மதிப்பீடு", trade: "வணிக", water: "நீர்", connection: "இணைப்பு", birth: "பிறப்பு", death: "இறப்பு", certificate: "சான்றிதழ்", registration: "பதிவு", register: "பதிவேடு", download: "பதிவிறக்கம்", search: "தேடல்", delayed: "தாமதமான", still: "இறந்த", no: "இல்லை", due: "பாக்கி", community: "சமூக", hall: "மண்டப", booking: "முன்பதிவு", councillor: "மன்ற உறுப்பினர்", election: "தேர்தல்", information: "தகவல்", marriage: "திருமண", panchayat: "ஊராட்சி", president: "தலைவர்", pension: "ஓய்வூதியம்", public: "பொது", ground: "மைதான", ward: "வார்டு", electricity: "மின்சாரம்", bill: "கட்டண ரசீது", status: "நிலை", disaster: "பேரிடர்", emergency: "அவசரம்", contact: "தொடர்பு", numbers: "எண்கள்", fire: "தீயணைப்பு", station: "நிலையம்", flood: "வெள்ளம்", control: "கட்டுப்பாடு", government: "அரசு", hospital: "மருத்துவமனை", police: "காவல்துறை", primary: "முதன்மை", health: "சுகாதாரம்", centre: "மையம்", veterinary: "கால்நடை", assistant: "உதவி", engineer: "பொறியாளர்", bill: "கட்டண ரசீது", collector: "வசூலிப்பாளர்", commissioner: "ஆணையர்", executive: "நிர்வாக", officer: "அலுவலர்", junior: "இளநிலை", mayor: "மேயர்", municipal: "நகராட்சி", chairman: "தலைவர்", revenue: "வருவாய்", sanitary: "சுகாதார", inspector: "ஆய்வாளர்", vice: "துணை", members: "உறுப்பினர்கள்", fees: "கட்டணங்கள்", fee: "கட்டணம்", payment: "கட்டணம்", lease: "குத்தகை", professional: "தொழில்முறை", outstanding: "நிலுவை", receipt: "ரசீது", history: "வரலாறு", calculator: "கணிப்பான்", view: "பார்வை", appeal: "மேல்முறையீடு", against: "எதிரான", land: "நிலம்", chitta: "சிட்டா", patta: "பட்டா", boundary: "எல்லை", verification: "சரிபார்ப்பு", certified: "சான்றளிக்கப்பட்ட", copy: "நகல்", document: "ஆவணம்", encumbrance: "வில்லங்க", guideline: "வழிகாட்டி", ownership: "உரிமை", survey: "நில அளவை", map: "வரைபடம்", maps: "வரைபடங்கள்", number: "எண்", details: "விவரங்கள்", fmb: "FMB", sketch: "வரைபடம்", natham: "நத்தம்", udR: "UDR", records: "பதிவுகள்", complaint: "புகார்", illegal: "சட்டவிரோத", encroachment: "ஆக்கிரமிப்பு", mosquito: "கொசு", noise: "ஒலி", pollution: "மாசு", open: "திறந்த", drain: "வடிகால்", park: "பூங்கா", stray: "தெருநாய்", animal: "விலங்கு", trees: "மரங்கள்", annual: "ஆண்டு", reports: "அறிக்கைகள்", asset: "சொத்து", council: "மன்ற", meetings: "கூட்டங்கள்", development: "மேம்பாட்டு", projects: "திட்டங்கள்", budget: "வரவு செலவு", agenda: "நிகழ்ச்சி நிரல்", resolutions: "தீர்மானங்கள்", smart: "ஸ்மார்ட்", city: "நகரம்", tenders: "டெண்டர்கள்", street: "தெரு", burial: "அடக்கம்", bus: "பேருந்து", stand: "நிலையம்", libraries: "நூலகங்கள்", markets: "சந்தைகள்", parks: "பூங்காக்கள்", toilets: "கழிப்பறைகள்", blockage: "அடைப்பு", new: "புதிய", reconnection: "மறுஇணைப்பு", septic: "செப்டிக்", tank: "தொட்டி", cleaning: "சுத்தம்", sewage: "கழிவுநீர்", underground: "நிலத்தடி", drainage: "வடிகால்", commercial: "வணிக", domestic: "வீட்டு", disconnection: "துண்டிப்பு", leakage: "கசிவு", meter: "மீட்டர்", reading: "வாசிப்பு", pipeline: "குழாய்", tanker: "டேங்கர்", schemes: "திட்டங்கள்", green: "பசுமை", housing: "வீட்டு வசதி", rain: "மழை", harvesting: "சேகரிப்பு", self: "சுய", help: "உதவி", group: "குழு", solid: "திட", waste: "கழிவு", urban: "நகர்ப்புற", poverty: "வறுமை", factory: "தொழிற்சாலை", cancellation: "ரத்து", renewal: "புதுப்பிப்பு", slaughter: "இறைச்சி", house: "வீடு", transparency: "வெளிப்படைத்தன்மை", rti: "RTI", staff: "பணியாளர்", work: "பணி", progress: "முன்னேற்றம்", biomedical: "உயிரியல் மருத்துவ", bulk: "மொத்த", pickup: "சேகரிப்பு", door: "வீட்டு", vehicle: "வாகன", plastic: "நெகிழி", dustbin: "குப்பைத்தொட்டி", meter: "மீட்டர்"
};

Object.assign(tamilServiceWords, {
  correction: "திருத்தம்", management: "மேலாண்மை", programs: "திட்டங்கள்", program: "திட்டம்", charges: "கட்டணங்கள்", user: "பயனர்", vacant: "காலி", drinking: "குடிநீர்", toilet: "கழிப்பறை", village: "கிராம", alleviation: "ஒழிப்பு", citizen: "குடிமக்கள்", charter: "சாசனம்", timelines: "காலக்கெடுக்கள்", directory: "அடைவு", audit: "தணிக்கை", staff: "பணியாளர்", market: "சந்தை", shop: "கடை", rent: "வாடகை", solid: "திட", e: "மின்", a: "ஏ", collection: "சேகரிப்பு", form: "படிவம்", submit: "சமர்ப்பித்தல்", online: "ஆன்லைன்", offline: "நேரில்", official: "அதிகாரப்பூர்வ", source: "மூலம்", related: "தொடர்புடைய", services: "சேவைகள்", service: "சேவை", time: "நேரம்", application: "விண்ணப்பம்", applications: "விண்ணப்பங்கள்", details: "விவரங்கள்", government: "அரசு", links: "இணைப்புகள்", link: "இணைப்பு", status: "நிலை", water: "நீர்", connection: "இணைப்பு", electricity: "மின்சாரம்", utility: "வசதி", utilities: "வசதிகள்", records: "பதிவுகள்", register: "பதிவேடு", tax: "வரி", fees: "கட்டணங்கள்", payment: "கட்டணம்", payments: "கட்டணங்கள்", property: "சொத்து", land: "நிலம்", birth: "பிறப்பு", death: "இறப்பு", certificate: "சான்றிதழ்", certificates: "சான்றிதழ்கள்", building: "கட்டிடம்", construction: "கட்டுமானம்", trade: "வணிகம்", business: "வணிகம்", waste: "கழிவு", public: "பொது", information: "தகவல்", transparency: "வெளிப்படைத்தன்மை", welfare: "நலன்", schemes: "திட்டங்கள்", administrative: "நிர்வாக", pay: "செலுத்தல்", value: "மதிப்பு", dead: "இறந்த", removal: "அகற்றல்", light: "விளக்கு", meeting: "கூட்டம்", plans: "திட்டங்கள்", plan: "திட்டம்", tender: "டெண்டர்", tenders: "டெண்டர்கள்", crematorium: "சுடுகாடு", points: "இடங்கள்", parking: "வாகன நிறுத்தம்", food: "உணவு", stall: "கடை"
});

function tamilServiceName(value) {
  const name = String(value || "").trim();
  if (!name) return "";
  if (visibleTamil[name]) return visibleTamil[name];
  return name.split(/(\s+|&|\/|-)/).map(part => {
    const key = part.toLowerCase();
    return tamilServiceWords[key] || part;
  }).join("").replace(/\s+/g, " ").trim();
}

function tamilCategory(value) {
  const key = String(value || "").trim().toLowerCase();
  return ({ applications: "விண்ணப்பங்கள்", "birth and death": "பிறப்பு மற்றும் இறப்பு", birth_death: "பிறப்பு மற்றும் இறப்பு", building: "கட்டிடங்கள்", building_construction: "கட்டிடங்கள்", certificates: "சான்றிதழ்கள்", citizen_services: "குடிமக்கள் சேவைகள்", emergency_services: "அவசர சேவைகள்", officials_directory: "அலுவலர் அடைவு", payments: "கட்டணங்கள்", property_land: "நிலம் மற்றும் சொத்து", property_tax: "சொத்து வரி", public_complaints: "பொதுமக்கள் புகார்கள்", public_information: "பொது தகவல்", public_records: "பொது பதிவுகள்", public_utilities: "பொது வசதிகள்", sewerage: "கழிவுநீர்", tax_dashboard: "வரி டாஷ்போர்டு", trade_business: "வணிகம்", transparency: "வெளிப்படைத்தன்மை", waste_management: "கழிவு மேலாண்மை", water_supply: "குடிநீர்", welfare_schemes: "நலத்திட்டங்கள்", "electricity / utility services": "மின்சாரம் / பயன்பாட்டு சேவைகள்", "public utilities": "பொது வசதிகள்", "public information": "பொது தகவல்", "public records": "பொது பதிவுகள்", "local government services": "உள்ளாட்சி சேவைகள்" })[key] || visibleTamil[value] || value || "";
}

function tamilCategoryDescription(value) {
  return ({
    property_land: "அதிகாரப்பூர்வ நிலப் பதிவுகள், பதிவு, நில அளவை, திட்டமிடல் மற்றும் அனுமதி இணையதளங்களைக் கண்டறியவும்.",
    property_tax: "சொத்து வரியைப் பார்ப்பது, செலுத்துவது, ரசீது மற்றும் மதிப்பீட்டிற்கான அதிகாரப்பூர்வ இணைப்புகள்.",
    water_supply: "குடிநீர் இணைப்பு, கட்டணம், செலுத்துதல் மற்றும் புகார்களுக்கான அதிகாரப்பூர்வ தளங்கள்.",
    sewerage: "கழிவுநீர், நிலத்தடி வடிகால், செப்டிக் மற்றும் அடைப்பு சேவை இணைப்புகள்.",
    building_construction: "திட்ட அனுமதி, ஒப்புதல், கட்டுமானம் மற்றும் அனுமதி இணைப்புகள்.",
    trade_business: "உள்ளூர் வணிகங்களுக்கான அதிகாரப்பூர்வ உரிமம் மற்றும் புதுப்பிப்பு இணைப்புகள்.",
    birth_death: "பிறப்பு பதிவு, சான்றிதழ் தேடல் மற்றும் பதிவிறக்க இணைப்புகள்.",
    waste_management: "உள்ளாட்சி கழிவு மேலாண்மை மற்றும் புகார் இணைப்புகள்.",
    public_complaints: "அதிகாரப்பூர்வ புகார் இணையதளங்கள் மற்றும் துறை புகார் இணைப்புகள்.",
    citizen_services: "முன்பதிவு, வார்டு விவரங்கள், பிரதிநிதிகள் மற்றும் குடிமக்கள் சேவைகள்.",
    tax_dashboard: "அதிகாரப்பூர்வ வரி மற்றும் கட்டண செலுத்தும் தளங்களின் ஒருங்கிணைந்த பட்டியல்.",
    certificates: "அதிகாரப்பூர்வ சான்றிதழ் விண்ணப்பம் மற்றும் பதிவிறக்க ஆதாரங்கள்.",
    applications: "பொதுவான உள்ளாட்சி சேவைகளுக்கான அதிகாரப்பூர்வ விண்ணப்ப இணைப்புகள்.",
    public_information: "வரவு செலவு, டெண்டர்கள், கூட்டங்கள், வரைபடங்கள், திட்டங்கள் மற்றும் அறிக்கைகள்.",
    welfare_schemes: "உள்ளாட்சி தொடர்பான நலன் மற்றும் வளர்ச்சித் திட்டங்கள்.",
    payments: "அதிகாரப்பூர்வ கட்டண இணையதளங்கள் மட்டும். இங்கே கட்டணம் வசூலிக்கப்படாது.",
    officials_directory: "வெளியிடப்பட்ட அதிகாரப்பூர்வ தொடர்பு மற்றும் அலுவலர் அடைவு இணைப்புகள்.",
    public_records: "அதிகாரப்பூர்வ ஆதாரங்களில் இருந்து பதிவேடுகள், வரைபடங்கள், தீர்மானங்கள் மற்றும் சொத்து பதிவுகள்.",
    emergency_services: "அதிகாரப்பூர்வ அவசர மற்றும் அத்தியாவசிய பொது சேவை தகவல்கள்.",
    public_utilities: "பொது கழிப்பறைகள், பூங்காக்கள், மண்டபங்கள், சந்தைகள், நூலகங்கள் மற்றும் பிற வசதிகள்.",
    "electricity / utility services": "மின் கட்டண நிலை, செலுத்துதல் மற்றும் பிற அதிகாரப்பூர்வ பயன்பாட்டு சேவைத் தகவல்கள்.",
    transparency: "RTI, வரவு செலவு, தணிக்கை, டெண்டர்கள், குடிமக்கள் சாசனம் மற்றும் காலக்கெடுக்கள்."
  })[String(value || "").toLowerCase()] || "அதிகாரப்பூர்வ அரசு சேவைகள் மற்றும் தொடர்புடைய வழிகாட்டுதல் தகவல்கள்.";
}

function tamilStatus(value) {
  return ({ "Apply Online": "ஆன்லைனில் விண்ணப்பிக்கவும்", "Online Form → Submit Offline": "ஆன்லைன் படிவம் → அலுவலகத்தில் சமர்ப்பிக்கவும்", "Information/Search Only": "தகவல் / தேடல் மட்டும்", "Offline/Office Visit": "நேரில் அலுவலகத்தை அணுகவும்" })[value] || value || "";
}

function localizedServiceLabelNote(service) {
  const label = service.service_label || "";
  if (state.lang !== "ta") return service.service_label_note || "";
  return ({
    "Apply Online": "இணையவழியில் விண்ணப்பிக்கலாம். தகுதி மற்றும் தேவையான ஆவணங்களைப் பார்த்து அதிகாரப்பூர்வ தளத்தில் சமர்ப்பிக்கவும்.",
    "Online Form → Submit Offline": "முதலில் படிவத்தை இணையத்தில் நிரப்பி, தேவையான மீதிப் படிகளை நேரில் முடிக்கவும்.",
    "Information/Search Only": "சேவை தகவல், தகுதி, அலுவலக விவரங்கள் மற்றும் தொடர்புடைய வழிகாட்டுதலைப் பார்க்கலாம்.",
    "Offline/Office Visit": "சேவை தகவலைப் பார்த்து அலுவலகத்திற்குச் சென்று நேரில் செயல்முறையை முடிக்கவும்."
  })[label] || service.service_label_note || "";
}

function renderDashboard() {
  const services = state.data.services || [];
  const categories = state.data.categories || [];
  const paymentCount = services.filter(s => s.paymentLink).length;
  const applicationCount = services.filter(s => s.applicationLink).length;
  document.getElementById("dashboard").innerHTML = `
    <div class="grid stats">
      ${stat("Official services indexed", services.length, "Gateway directory")}
      ${stat("Categories", categories.length, "All local-body areas")}
      ${stat("Official payment links", paymentCount, "Government portals only")}
      ${stat("Official application links", applicationCount, "No duplicate forms")}
    </div>

    <div class="section-title">
      <h2>Main dashboard categories</h2>
      <button class="ghost" data-view-jump="directory">View all</button>
    </div>
    <div class="grid three">
      ${categories.map(c => `
        <button class="item category-tile" data-category-jump="${esc(c.id)}">
          <h3>${esc(categoryName(c))}</h3>
          <p>${esc(state.lang === "ta" ? tamilCategoryDescription(c.id) : c.description)}</p>
          <span class="badge">${services.filter(s => s.category === c.id).length} ${state.lang === "ta" ? "சேவைகள்" : "services"}</span>
        </button>
      `).join("")}
    </div>
  `;
}

function filteredServices() {
  const searchInput = document.getElementById("globalSearch");
  const categoryInput = document.getElementById("categoryFilter");
  const bodyInput = document.getElementById("bodyFilter");
  const q = (searchInput ? searchInput.value : state.directoryFilters.q || "").trim().toLowerCase();
  const category = categoryInput ? categoryInput.value : (state.directoryFilters.category || "");
  const body = bodyInput ? bodyInput.value : (state.directoryFilters.body || "");
  return (state.data.services || []).filter(service => {
    const haystack = [
      service.name,
      service.description,
      service.eligibility,
      service.documents,
      service.department,
      ...(service.tags || [])
    ].join(" ").toLowerCase();
    const categoryOk = !category || service.category === category;
    const bodyOk = !body || (service.localBodies || []).includes(body);
    const queryOk = !q || haystack.includes(q);
    return categoryOk && bodyOk && queryOk;
  });
}

function renderDirectory() {
  const active = document.activeElement && document.activeElement.id === "globalSearch";
  const selection = active ? {
    start: document.activeElement.selectionStart,
    end: document.activeElement.selectionEnd,
    value: document.activeElement.value
  } : null;
  const list = filteredServices();
  const filters = state.directoryFilters || { q: "", category: "", body: "" };
  const categoryOptions = (state.data.categories || []).map(c => `<option value="${esc(c.id)}" ${filters.category === c.id ? "selected" : ""}>${esc(categoryName(c))}</option>`).join("");
  document.getElementById("directory").innerHTML = `
    <section class="hero-band directory-hero">
      <div>
        <h2 data-i18n="heroTitle">Tamil Nadu Local Government Service Gateway</h2>
        <p data-i18n="heroText">Search services, ask AI guidance, save details securely, and open verified official links.</p>
      </div>
      <div class="hero-actions">
        <button class="primary" data-view-jump="directory" data-i18n="browseServices">Browse Services</button>
        <button class="secondary" id="voiceSearchButton" data-i18n="voiceSearch">Voice Search</button>
        <button class="secondary" id="aiModeButton">AI Mode</button>
      </div>
    </section>
    <section class="search-zone directory-search">
      <input id="globalSearch" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Search patta, property tax, water bill, birth certificate..." value="${esc(filters.q || "")}">
      <select id="categoryFilter">
        <option value="" ${!filters.category ? "selected" : ""}>All categories</option>
        ${categoryOptions}
      </select>
      <select id="bodyFilter">
        <option value="" ${!filters.body ? "selected" : ""}>All local bodies</option>
        <option value="Village Panchayat" ${filters.body === "Village Panchayat" ? "selected" : ""}>${esc(localBodyName("Village Panchayat"))}</option>
        <option value="Panchayat Union (Block)" ${filters.body === "Panchayat Union (Block)" ? "selected" : ""}>${esc(localBodyName("Panchayat Union (Block)"))}</option>
        <option value="District Panchayat" ${filters.body === "District Panchayat" ? "selected" : ""}>${esc(localBodyName("District Panchayat"))}</option>
        <option value="Town Panchayat" ${filters.body === "Town Panchayat" ? "selected" : ""}>${esc(localBodyName("Town Panchayat"))}</option>
        <option value="Municipality" ${filters.body === "Municipality" ? "selected" : ""}>${esc(localBodyName("Municipality"))}</option>
        <option value="Municipal Corporation" ${filters.body === "Municipal Corporation" ? "selected" : ""}>${esc(localBodyName("Municipal Corporation"))}</option>
        <option value="Cantonment where applicable" ${filters.body === "Cantonment where applicable" ? "selected" : ""}>${esc(localBodyName("Cantonment where applicable"))}</option>
      </select>
    </section>
    <div class="section-title">
      <h2>${list.length} services</h2>
      <span class="meta">Select a service to read details and open the official website.</span>
    </div>
    ${list.length ? `<div class="grid three">${list.map(serviceCard).join("")}</div>` : `<div class="empty">No service matched your search.</div>`}
  `;
  if (active) {
    requestAnimationFrame(() => {
      const next = document.getElementById("globalSearch");
      if (next) {
        next.focus();
        if (selection) {
          try {
            const pos = Math.min(selection.end ?? selection.value.length, next.value.length);
            next.setSelectionRange(pos, pos);
          } catch (_) {}
        }
      }
    });
  }
}

function renderProfile() {
  const profile = state.data.profile || {};
  const user = state.data.user;
  if (user && !isViewUnlocked("profile") && state.view !== "profile") {
    document.getElementById("profile").innerHTML = renderVaultLocked("Profile Vault");
    return;
  }
  document.getElementById("profile").innerHTML = user ? `
    <div class="panel">
      <h2>Citizen Profile Vault</h2>
      <p>Save reusable details for future applications. You can copy these while filling official websites.</p>
      <div class="policy-list">
        <span>PIN protected</span>
        <span>Reusable form details</span>
        <span>Extra details allowed</span>
        <span>Manual official submission</span>
      </div>
    </div>
    <form class="form-panel" id="profileForm">
      <div class="form-grid">
        ${profileInput("full_name", "Full name", profile.full_name || user.name || "")}
        ${profileInput("tamil_name", "Name in Tamil", profile.tamil_name || "")}
        ${profileInput("date_of_birth", "Date of birth", profile.date_of_birth || "", "date")}
        ${profileSelect("gender", "Gender", profile.gender || "", ["", "Female", "Male", "Other"])}
        ${profileInput("phone", "Phone", profile.phone || "")}
        ${profileInput("email", "Email", profile.email || user.email || "", "email")}
        ${profileInput("aadhaar_last4", "Aadhaar last 4 digits only", profile.aadhaar_last4 || "", "text", "Do not store full Aadhaar number here")}
        ${profileInput("guardian_name", "Father / Mother / Guardian name", profile.guardian_name || "")}
        ${profileInput("door_no", "Door number", profile.door_no || "")}
        ${profileInput("street", "Street", profile.street || "")}
        ${profileInput("village_town", "Village / Town", profile.village_town || "")}
        ${profileInput("local_body", "Local body", profile.local_body || "")}
        ${profileInput("district", "District", profile.district || "")}
        ${profileInput("taluk", "Taluk", profile.taluk || "")}
        ${profileInput("pincode", "Pincode", profile.pincode || "")}
        ${profileInput("occupation", "Occupation", profile.occupation || "")}
        ${profileInput("annual_income", "Annual income", profile.annual_income || "")}
        ${profileInput("community", "Community / category", profile.community || "")}
        ${profileInput("ration_card_hint", "Ration card hint", profile.ration_card_hint || "")}
        ${profileInput("voter_id_hint", "Voter ID hint", profile.voter_id_hint || "")}
        ${profileInput("bank_account_hint", "Bank account hint", profile.bank_account_hint || "")}
        <label class="full">Extra details you want to save<textarea name="extra_details" placeholder="Add any extra reusable application detail">${esc(profile.extra_details || "")}</textarea></label>
        <label class="full">Notes for yourself<textarea name="notes" placeholder="Example: document numbers to remember, not sensitive passwords">${esc(profile.notes || "")}</textarea></label>
      </div>
      <div class="row-actions">
        <button class="primary" type="submit">Save Profile Vault</button>
        <button class="secondary" type="button" data-copy-profile>Copy details</button>
        <button class="ghost" type="button" data-download-profile>Download text copy</button>
      </div>
      <p class="meta">Last updated: ${esc(profile.updated_at || "Not saved yet")}</p>
    </form>
  ` : authPrompt("Login to use Profile Vault. This stores only your reusable form-assist details.");
}

function renderVaultSetup() {
  return "";
}

function renderVaultLocked(title) {
  const localizedTitle = state.lang === "ta" ? ({
    "Profile Vault": "சுயவிவர சேமிப்பு",
    "Official Portal Accounts": "அதிகாரப்பூர்வ தள கணக்குகள்",
    "Documents": "ஆவணங்கள்",
    "Saved Services": "சேமிக்கப்பட்ட சேவைகள்",
    "Recently Visited": "சமீபத்தில் பார்வையிட்டவை"
  })[title] || title : title;
  return `<div class="empty vault-locked">
    <h2>${esc(localizedTitle)} ${state.lang === "ta" ? "பூட்டப்பட்டுள்ளது" : "is locked"}</h2>
    <p>${state.lang === "ta" ? "பாதுகாப்பான விவரங்களைப் பார்க்க அல்லது திருத்த உங்கள் சேமிப்பக பூட்டை உள்ளிடவும்." : "Enter your vault PIN to view or edit secure details."}</p>
    <button class="primary" data-unlock-vault>${esc(t("vault.unlock"))}</button>
  </div>`;
}

function profileInput(name, label, value, type = "text", hint = "") {
  return `<label>${esc(label)}<input name="${esc(name)}" type="${esc(type)}" value="${esc(value || "")}" placeholder="${esc(hint)}"></label>`;
}

function profileSelect(name, label, value, options) {
  return `<label>${esc(label)}<select name="${esc(name)}">${options.map(option => `<option value="${esc(option)}" ${option === value ? "selected" : ""}>${esc(option || "Select")}</option>`).join("")}</select></label>`;
}

function renderAccounts() {
  const user = state.data.user;
  const accounts = state.data.portalAccounts || [];
  if (user && !isViewUnlocked("accounts") && state.view !== "accounts") {
    document.getElementById("accounts").innerHTML = renderVaultLocked("Official Portal Accounts");
    return;
  }
  document.getElementById("accounts").innerHTML = user ? `
    <div class="panel">
      <h2>Official Portal Account Notes</h2>
      <p>Save official portal URL, username and password hint. Real passwords and automatic logins are not stored or performed.</p>
      <div class="policy-list">
        <span>Username and hint only</span>
        <span>No password storage</span>
        <span>No auto-login</span>
        <span>Open official login manually</span>
      </div>
    </div>
    <form class="form-panel" id="accountForm">
      <div class="form-grid">
        ${profileInput("portal_name", "Official portal name", "")}
        ${profileInput("official_url", "Official URL", "https://")}
        ${profileInput("username", "Username / registered mobile / email", "")}
        ${profileInput("password_hint", "Password hint only", "", "text", "Never enter the real password")}
        ${profileSelect("account_status", "Account status", "Not created", ["Not created", "Created", "OTP required", "Needs update"])}
        <label class="full">Notes<textarea name="notes" placeholder="Example: account created with mobile number ending 3210"></textarea></label>
      </div>
      <button class="primary" type="submit">Save portal note</button>
    </form>
    <div class="section-title"><h2>Saved portal notes</h2></div>
    ${accounts.length ? `<div class="grid three">${accounts.map(accountCard).join("")}</div>` : `<div class="empty">No portal account notes saved yet.</div>`}
  ` : authPrompt("Login to save official portal account notes. Passwords are not stored.");
}

function accountCard(account) {
  return `<div class="item">
    <div class="item-head">
      <h3>${esc(account.portal_name)}</h3>
      <span class="badge">${esc(account.account_status)}</span>
    </div>
    <p><b>Username:</b> ${esc(account.username || "Not saved")}</p>
    <p><b>Password hint:</b> ${esc(account.password_hint || "Not saved")}</p>
    <p>${esc(account.notes || "")}</p>
    <div class="row-actions">
      <a class="primary link-button" href="${esc(account.official_url)}" target="_blank" rel="noopener">Open official login</a>
      <button class="secondary" data-view-account="${account.id}">View</button>
      <button class="ghost" data-edit-account="${account.id}">Edit</button>
      <button class="ghost" data-delete-account="${account.id}">Delete</button>
    </div>
  </div>`;
}

function renderDocuments() {
  const user = state.data.user;
  const docs = state.data.documents || [];
  if (user && !isViewUnlocked("documents") && state.view !== "documents") {
    document.getElementById("documents").innerHTML = renderVaultLocked("Documents");
    return;
  }
  document.getElementById("documents").innerHTML = user ? `
    <div class="panel">
      <h2>Document Vault</h2>
      <p>Add PDFs, document files or images for your own reference. Official websites still require manual upload by the citizen.</p>
      <div class="policy-list">
        <span>PDF / image / DOC support</span>
        <span>5 MB max file</span>
        <span>PIN protected</span>
        <span>Manual official upload</span>
      </div>
    </div>
    <div class="panel">
      <h2>Official document storage</h2>
      <p>Your government documents are handled securely through the official DigiLocker service. You will sign in directly on DigiLocker, and this gateway does not store your DigiLocker password or OTP.</p>
      <div class="row-actions">
        <button class="primary" type="button" id="openDigiLockerButton">Open DigiLocker</button>
      </div>
      <p class="meta">Access your documents through the official DigiLocker website and return here when you are done.</p>
    </div>
    <form class="form-panel" id="documentForm">
      <div class="form-grid">
        ${profileInput("document_type", "Document type", "", "text", "Aadhaar, Birth Certificate, Tax Receipt...")}
        ${profileInput("document_number_hint", "Document number hint", "", "text", "Last 4 digits or safe reference only")}
        ${profileInput("file_location_note", "File location note", "", "text", "Example: phone gallery / laptop folder")}
        ${profileInput("issuing_authority", "Issuing authority", "")}
        ${profileInput("expiry_date", "Expiry date", "", "date")}
        <label class="full">Upload PDF / image / document<input name="document_file" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,application/pdf,image/png,image/jpeg,image/webp,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></label>
        <label class="full">Notes<textarea name="notes" placeholder="Example: keep original and photocopy ready"></textarea></label>
      </div>
      <div class="row-actions">
        <button class="primary" type="submit">Save document note</button>
        <button class="secondary" type="button" data-copy-documents>Copy document checklist</button>
      </div>
    </form>
    ${docs.some(doc => doc.expiry_date) ? `<div class="panel"><h2>Expiry reminders</h2>${docs.map(documentExpiryLine).join("")}</div>` : ""}
    <div class="section-title"><h2>Saved document checklist</h2></div>
    ${docs.length ? `<div class="grid three">${docs.map(documentCard).join("")}</div>` : `<div class="empty">No document checklist items saved yet.</div>`}
  ` : authPrompt("Login to save document checklist notes.");
  notifyDocumentExpiries(docs);
}

function documentCard(doc) {
  return `<div class="item">
    <div class="item-head">
      <h3>${esc(doc.document_type)}</h3>
      <span class="badge">${esc(doc.expiry_date || "No expiry")}</span>
    </div>
    <p><b>Reference:</b> ${esc(doc.document_number_hint || "Not saved")}</p>
    <p><b>File:</b> ${esc(doc.original_filename || "No file uploaded")} ${doc.file_size ? `(${Math.round(doc.file_size / 1024)} KB)` : ""}</p>
    <p><b>File location:</b> ${esc(doc.file_location_note || "Not saved")}</p>
    <p><b>Authority:</b> ${esc(doc.issuing_authority || "Not saved")}</p>
    <p><b>Expiry:</b> ${esc(doc.expiry_date || "No expiry")}</p>
    <p>${esc(doc.notes || "")}</p>
    <div class="row-actions">
      <button class="secondary" data-view-document="${doc.id}">View</button>
      <button class="ghost" data-edit-document="${doc.id}">Edit</button>
      <button class="ghost" data-delete-document="${doc.id}">Delete</button>
    </div>
  </div>`;
}

function documentExpiryLine(doc) {
  if (!doc.expiry_date) return "";
  const expiry = new Date(doc.expiry_date);
  if (Number.isNaN(expiry.getTime())) return "";
  const now = new Date();
  const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
  if (diffDays < 0) return `<div class="notice-line">${esc(doc.document_type)} has reached its expiry date.</div>`;
  if (diffDays <= 30) return `<div class="notice-line">${esc(doc.document_type)} will expire in ${diffDays} day${diffDays === 1 ? "" : "s"}.</div>`;
  return "";
}

function notifyDocumentExpiries(docs) {
  if (!state.data.user) return;
  const alerts = (docs || []).map(doc => {
    if (!doc.expiry_date) return "";
    const expiry = new Date(doc.expiry_date);
    if (Number.isNaN(expiry.getTime())) return "";
    const diffDays = Math.ceil((expiry.getTime() - new Date().getTime()) / (24 * 60 * 60 * 1000));
    const key = `${doc.id}:${doc.expiry_date}`;
    if (diffDays < 0) {
      if (state.expiryNotified[key]) return "";
      state.expiryNotified[key] = true;
      return `${doc.document_type} has reached its expiry date.`;
    }
    if (diffDays <= 30) {
      if (state.expiryNotified[key]) return "";
      state.expiryNotified[key] = true;
      return `${doc.document_type} will expire in ${diffDays} day${diffDays === 1 ? "" : "s"}.`;
    }
    return "";
  }).filter(Boolean);
  if (alerts.length) toast(alerts[0]);
}

function serviceCard(service) {
  const saved = (state.data.bookmarks || []).includes(service.id);
  const category = getCategory(service.category);
  return `
    <article class="item service-card">
      <div class="item-head">
        <div>
          <h3>${esc(localizedService(service, "name", "சேவை"))}</h3>
          ${serviceLabelLine(service)}
        </div>
        <button class="small-icon ${saved ? "saved" : ""}" data-bookmark="${esc(service.id)}" title="Bookmark">★</button>
      </div>
      <p>${esc(localizedService(service, "description"))}</p>
      <div class="card-tags">
        <span class="badge">${esc(localizedService(service, "category", categoryName(category)))}</span>
        ${service.officialWebsite ? `<span class="badge good">${esc(t("officialWebsite"))}</span>` : ""}
      </div>
      <div class="row-actions">
        <button class="primary" data-service="${esc(service.id)}">${esc(t("details"))}</button>
        <button class="secondary" data-open-official="${esc(service.id)}">${esc(t("officialWebsite"))}</button>
      </div>
    </article>
  `;
}

function renderBookmarks() {
  const ids = state.data.bookmarks || [];
  const list = (state.data.services || []).filter(s => ids.includes(s.id));
  if (state.data.user && !isViewUnlocked("bookmarks") && state.view !== "bookmarks") {
    document.getElementById("bookmarks").innerHTML = renderVaultLocked("Saved Services");
    return;
  }
  document.getElementById("bookmarks").innerHTML = state.data.user
    ? (list.length ? `<div class="grid three">${list.map(serviceCard).join("")}</div>` : `<div class="empty">No saved services yet.</div>`)
    : authPrompt("Login to save favourite services. The account stores only bookmarks, history and feedback.");
}

function renderRecent() {
  if (!state.data.user) {
    document.getElementById("recent").innerHTML = authPrompt("Login to keep a local recently visited list.");
    return;
  }
  if (!isViewUnlocked("recent") && state.view !== "recent") {
    document.getElementById("recent").innerHTML = renderVaultLocked("Recently Visited");
    return;
  }
  const recentIds = (state.data.recent || []).map(r => r.service_id);
  const list = recentIds.map(id => (state.data.services || []).find(s => s.id === id)).filter(Boolean);
  document.getElementById("recent").innerHTML = list.length
    ? `<div class="grid three">${list.map(serviceCard).join("")}</div>`
    : `<div class="empty">No recently visited services yet.</div>`;
}

function authPrompt(message) {
  return `<div class="empty">${esc(message)} <button class="primary inline-button" id="loginFromPrompt">Login</button></div>`;
}

function renderLocalBodies() {
  document.getElementById("localBodies").innerHTML = `
    <div class="grid two">
      ${(state.data.localBodies || []).map(group => `
        <div class="panel">
          <h2>${esc(group.group)}</h2>
          <div class="policy-list">
            ${group.items.map(item => `<span>${esc(item)}</span>`).join("")}
          </div>
          <a class="primary link-button" href="${esc(group.officialWebsite)}" target="_blank" rel="noopener">Open official reference</a>
        </div>
      `).join("")}
    </div>
  `;
}

function renderEmergency() {
  document.getElementById("emergency").innerHTML = `
    <div class="grid three">
      ${(state.data.emergencyContacts || []).map(item => `
        <div class="item">
          <h3>${esc(item.name)}</h3>
          <strong class="emergency-number">${esc(item.number)}</strong>
          <p>Use official emergency channels directly. This gateway only displays reference links.</p>
          <a class="secondary link-button" href="${esc(item.website)}" target="_blank" rel="noopener">Official website</a>
        </div>
      `).join("")}
    </div>
  `;
}

function renderFeedback() {
  const myReports = state.data.myBrokenLinkReports || [];
  document.getElementById("feedback").innerHTML = `
    <form class="form-panel feedback-box" id="inlineFeedbackForm">
      <h2>Feedback / Broken Link Complaint Box</h2>
      <p>Use this only to report gateway directory issues, missing services or broken official links.</p>
      <div class="form-grid">
        <label>Type<select name="type"><option>Feedback</option><option>Broken Link</option><option>Missing Service</option><option>Wrong Details</option></select></label>
        <label>Related service<input name="serviceName" placeholder="Optional: service name"></label>
        <label class="full">Message<textarea name="message" placeholder="Explain the issue clearly"></textarea></label>
      </div>
      <button class="primary" type="submit">Submit</button>
    </form>

    <div class="panel">
      <h2>My Broken Link Reports</h2>
      <p>These are your own submitted reports. Other users cannot see them.</p>
      ${myReports.length ? `
        <div class="grid three">
          ${myReports.map(report => `
            <div class="item">
              <div class="item-head">
                <h3>${esc(report.service_name || report.service_name_snapshot || report.service_id || "Service")}</h3>
                <span class="badge">${esc(report.status || "pending")}</span>
              </div>
              <p><b>Reported URL:</b> ${esc(report.reported_url || "Not recorded")}</p>
              <p><b>Message:</b> ${esc(report.message || "")}</p>
              <p><b>Submitted:</b> ${esc(report.created_at || "")}</p>
            </div>
          `).join("")}
        </div>
      ` : `<div class="empty">No broken-link reports submitted yet.</div>`}
    </div>
  `;
}

function renderSettings() {
  const user = state.data.user;
  const settings = getSettings();
  if (!user) {
    document.getElementById("settings").innerHTML = authPrompt("Login to manage your notification and security settings.");
    return;
  }

  const lockMethod = settings.security?.lock_method || "none";
const configured = Boolean(settings.security?.configured);
const statusText = !configured
  ? "No lock"
  : lockMethod === "pattern"
    ? "Pattern saved"
    : lockMethod === "pin"
      ? "PIN saved"
      : "No lock";

  const modules = [
    ["profile", t("modules.profile")],
    ["accounts", t("modules.accounts")],
    ["documents", t("modules.documents")],
    ["bookmarks", t("modules.bookmarks")],
    ["recent", t("modules.recent")],
  ];

  document.getElementById("settings").innerHTML = `
    <div class="panel settings-profile-card">
      <div class="settings-profile-avatar" aria-hidden="true">${esc((user.name || user.email || "U").trim().charAt(0).toUpperCase())}</div>
      <div>
        <span class="meta">Signed-in account</span>
        <strong>${esc(user.name || "Gateway user")}</strong>
        <p>${esc(user.email || "")}</p>
      </div>
    </div>
    <div class="panel settings-card settings-security-summary">
      <span class="card-kicker">Security & Locks</span>
      <strong>Lock status: ${esc(statusText)}${configured ? ' <span class="badge good">Saved</span>' : ""}</strong>
      <p>Protect private profile, account, document, bookmark, and recent-activity pages with a PIN or pattern.</p>
      <div class="row-actions">
        <button type="button" class="primary" id="setPinButton">Set PIN</button>
        <button type="button" class="ghost" id="openSecurityDialogButton">Change Lock</button>
      </div>
    </div>

    <div class="panel">
      <div class="section-title">
        <div><span class="card-kicker">Access Control</span><h2>Protected Modules</h2></div>
        <span class="badge">${modules.length} modules</span>
      </div>
      <p class="meta">Choose which private pages require your saved lock.</p>
      <div class="policy-list stack protected-modules-list">
        ${modules.map(([id, label]) => `
          <label>
            <input type="checkbox" class="protectedModule" value="${id}"
              ${settings.security?.protected_modules?.includes(id) ? "checked" : ""}>
            ${label}
          </label>
        `).join("")}
      </div>
      <label style="margin-top:14px">Unlock timeout (minutes)
        <input id="unlockTimeoutMinutes" type="number" min="5" max="240" value="${esc(settings.security?.unlock_timeout_minutes || 20)}">
      </label>
      <div class="row-actions">
        <button class="primary" id="saveSettingsButton">Save Settings</button>
      </div>
    </div>

    <div class="panel">
      <h2>Lock Actions</h2>
      <p>Change your PIN/pattern, or disable the lock completely.</p>
      <div class="row-actions"><button class="ghost" id="disableSecurityButton">Disable Lock</button></div>
    </div>
  `;
}
function guidanceSteps(value) {
  if (!value) return [];
  const normalizeLineBreaks = item => String(item || '').replace(/\\n/g, '\n').trim();
  if (Array.isArray(value)) return value.map(normalizeLineBreaks).filter(Boolean);
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.map(normalizeLineBreaks).filter(Boolean);
  } catch (_) {
    // Admin guidance is stored as one step per line for easy editing.
  }
  return String(value).replace(/\\n/g, '\n').split(/\r?\n/).map(item => item.replace(/^\s*(?:\d+[.)]|[-*])\s*/, '').trim()).filter(Boolean);
}

function guidanceField(service, field) {
  if (state.lang === "ta" && service?.[`${field}_ta`]) return service[`${field}_ta`];
  return service?.[field] || "";
}

function guidanceStatusLabel(status) {
  const labels = state.lang === "ta"
    ? { verified: "சரிபார்க்கப்பட்டது", partially_verified: "ஓரளவு சரிபார்க்கப்பட்டது", needs_verification: "சரிபார்ப்பு தேவை", portal_unavailable: "அதிகாரப்பூர்வ தளம் கிடைக்கவில்லை" }
    : { verified: "Verified", partially_verified: "Partially verified", needs_verification: "Needs verification", portal_unavailable: "Official portal unavailable" };
  return labels[status] || labels.needs_verification;
}

function serviceGuidance(service) {
  const tamil = state.lang === "ta";
  const application = [
    guidanceField(service, "application_instructions"),
    guidanceField(service, "application_steps")
  ].find(value => value && !/not currently available in the service database/i.test(value)) || "";
  const applicationSteps = guidanceSteps(application);
  const notVerified = tamil
    ? "இந்தச் சேவைக்கான துல்லியமான தள வழிசெலுத்தல் வழிமுறைகள் இன்னும் சரிபார்க்கப்படவில்லை. அதிகாரப்பூர்வ இணையதளத்தில் தற்போதைய மெனுக்களைச் சரிபார்க்கவும்."
    : "Service-specific portal navigation instructions have not been verified yet. Check the current menus on the official website.";
  const applyHeading = tamil ? "எப்படி விண்ணப்பிப்பது" : "How to Apply";
  return `
    <details class="service-guidance" open>
      <summary>${esc(applyHeading)}</summary>
      ${applicationSteps.length ? `<ol>${applicationSteps.map(step => `<li>${esc(step)}</li>`).join("")}</ol>` : `<p>${esc(notVerified)}</p>`}
    </details>`;
}

function openService(serviceId) {
  const service = getService(serviceId);
  if (!service) return;
  state.activeServiceId = serviceId;
  recordVisit(serviceId);
  document.getElementById("serviceTitle").textContent = localizedService(service, "name", "சேவை");
  document.getElementById("serviceDept").textContent = localizedService(service, "department");
  const details = [
    [state.lang === "ta" ? "சேவை பெயர்" : "Service Name", localizedService(service, "name")],
    [state.lang === "ta" ? "செயலாக்கத் துறை" : "Processing Department", localizedService(service, "department")],
    [state.lang === "ta" ? "வகை" : "Category", state.lang === "ta" ? tamilCategory(service.category) : categoryName(getCategory(service.category))],
    [state.lang === "ta" ? "விளக்கம்" : "Description", localizedService(service, "description")],
    [state.lang === "ta" ? "தகுதி" : "Eligibility", localizedService(service, "eligibility")],
    [state.lang === "ta" ? "தேவையான ஆவணங்கள்" : "Required Documents", localizedService(service, "documents")],
    [state.lang === "ta" ? "செயலாக்க நேரம்" : "Processing Time", localizedService(service, "processing_time")],
    [state.lang === "ta" ? "கட்டணம்" : "Fee", localizedService(service, "fee")],
    [state.lang === "ta" ? "அதிகாரப்பூர்வ இணையதளம்" : "Official Website", service.officialWebsite],
    [state.lang === "ta" ? "நிலை" : "Status", localizedService(service, "status")],
  ].filter(([, value]) => String(value || "").trim());
  document.getElementById("serviceBody").innerHTML = `
    <div class="detail-grid">
      ${details.map(([label, value]) => detail(label, value)).join("")}
    </div>
    ${service.service_label ? `
      <div class="service-info-box">
        <strong>${esc(service.service_label)}</strong>
      <p>${esc(localizedServiceLabelNote(service))}</p>
      </div>
    ` : ""}
    ${serviceGuidance(service)}
    <div class="official-links">
      ${officialButton("Official Website", service.officialWebsite, "primary")}
    </div>
    <div class="row-actions detail-actions">
      <button class="ghost" data-share="${esc(service.id)}">Share Service</button>
      <button class="ghost" data-bookmark="${esc(service.id)}">Bookmark</button>
      <button class="ghost" data-feedback-type="Broken Link" data-feedback-service="${esc(service.id)}">Report Broken Link</button>
    </div>
  `;
  document.getElementById("serviceDialog").showModal();
  translateRenderedUi();
}

function detail(label, value) {
  return `<div class="detail-row"><span>${esc(label)}</span><p>${esc(value || "Not published online. Please use the official website or local office details where available.")}</p></div>`;
}

function officialButton(label, url, variant) {
  if (!url) return "";
  return `<button class="${variant}" data-url="${esc(url)}">${esc(label)}</button>`;
}

function getService(id) {
  return (state.data.services || []).find(service => service.id === id);
}

async function recordVisit(serviceId) {
  if (!state.data.user) return;
  try {
    await api("/api/visit", { method: "POST", body: JSON.stringify({ serviceId }) });
  } catch (_) {}
}

async function toggleBookmark(serviceId) {
  if (!state.data.user) {
    openAuth();
    return;
  }
  const result = await api("/api/bookmark", { method: "POST", body: JSON.stringify({ serviceId }) });
  const bookmarks = new Set(state.data.bookmarks || []);
  if (result.saved) bookmarks.add(serviceId); else bookmarks.delete(serviceId);
  state.data.bookmarks = [...bookmarks];
  toast(result.saved ? "Service saved" : "Service removed");
  renderBookmarks();
}

function openOfficial(serviceId, linkType = "officialWebsite") {
  const service = getService(serviceId);
  if (!service) return;
  const url = service[linkType] || service.officialWebsite;
  recordVisit(serviceId);
  window.open(url, "_blank", "noopener");
}

function openDigiLocker() {
  const url = state.data.digilockerUrl || "https://www.digilocker.gov.in/";
  window.open(url, "_blank", "noopener");
}

function openAuth(mode = "login") {
  resetAuthForms();
  const loginStatus = document.getElementById("loginStatus");
  if (loginStatus) {
    loginStatus.hidden = true;
    loginStatus.textContent = "";
  }
  setAuthMode(mode);
  document.getElementById("authDialog").showModal();
  translateRenderedUi();
  document.querySelectorAll('#authDialog [data-toggle-password]').forEach(updatePasswordToggle);
}

function setAuthMode(mode) {
  document.querySelectorAll("[data-auth-tab]").forEach(btn => btn.classList.toggle("active", btn.dataset.authTab === mode));
  document.getElementById("loginPanel").hidden = mode !== "login";
  document.getElementById("signupPanel").hidden = mode !== "signup";
  document.getElementById("authTitle").textContent = mode === "login" ? "Login" : "Signup";
  document.getElementById("authSub").textContent = mode === "login" ? "Access saved services and secure vault." : "Create one unique account with your email.";
}

function openVault() {
  const settings = getSettings();
  state.securityMode = settings.security?.lock_method || "pin";
  document.getElementById("vaultPin").value = "";
  state.vaultPattern = [];
  renderPatternGrid("vaultPatternGrid", "vault");
  document.getElementById("vaultPatternWrap").hidden = state.securityMode !== "pattern";
  document.getElementById("vaultTitle").textContent = settings.security?.configured ? t("vault.unlock") : t("vault.create");
  document.getElementById("vaultSub").textContent = settings.security?.configured ? t("vault.enterLock") : t("vault.createPin");
  const vaultLabel = document.querySelector('#vaultDialog label');
  if (vaultLabel) vaultLabel.firstChild.textContent = t("vault.pin");
  const unlockButton = document.getElementById("unlockVaultButton");
  if (unlockButton) unlockButton.textContent = t("vault.unlockButton");
  document.getElementById("vaultDialog").showModal();
  translateRenderedUi();
  document.querySelectorAll('#vaultDialog [data-toggle-password]').forEach(updatePasswordToggle);
}

function resetAuthForms() {
  ["loginEmail", "loginPassword", "regName", "regEmail", "regPassword", "regConfirmPassword", "forgotEmail", "vaultPin", "securityCurrentSecret", "securityNewSecret"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  state.vaultPattern = [];
  state.securityPattern = [];
  state.securityCurrentPattern = [];
  state.securityNewPattern = [];
  state.securityConfirmPattern = [];
}

function clearTransientSensitiveState() {
  [
    "loginEmail",
    "loginPassword",
    "regName",
    "regEmail",
    "regPassword",
    "regConfirmPassword",
    "forgotEmail",
    "vaultPin",
    "securityNewSecret",
    "securityUnlockTimeout"
  ].forEach(id => {
    const el = document.getElementById(id);
    if (el && ["password", "email", "text", "number"].includes(el.type) && document.activeElement !== el) {
      el.value = "";
    }
  });
  state.vaultPattern = [];
  state.securityPattern = [];
  state.securityCurrentPattern = [];
  state.securityNewPattern = [];
  state.securityConfirmPattern = [];
}

function currentSecuritySecret() {
  return state.securityMode === "pattern"
    ? state.vaultPattern.join("")
    : (document.getElementById("vaultPin").value || "");
}

function openSecurityDialog() {
  const settings = getSettings();
  state.securityMode = document.querySelector('#settings input[name="settingsLockMethod"]:checked')?.value || settings.security?.lock_method || "none";
  document.getElementById("securityCurrentSecret").value = "";
  document.getElementById("securityNewSecret").value = "";
  document.getElementById("securityUnlockTimeout").value = settings.security?.unlock_timeout_minutes || 20;
  state.securityCurrentPattern = [];
  state.securityNewPattern = [];
  state.securityConfirmPattern = [];
  syncSecurityMethodRadios(state.securityMode);
  renderPatternGrid("securityCurrentPatternGrid", "security-current");
  renderPatternGrid("securityPatternGrid", "security-new");
  renderPatternGrid("securityPatternConfirmGrid", "security-confirm");
  updateSecurityDialogUI();
  document.getElementById("settingsDialog").showModal();
}

function lockLabel(method) {
  return ({ none: "No lock", pin: "PIN", pattern: "Pattern" }[method] || "Lock");
}

function syncSecurityMethodRadios(method) {
  document.querySelectorAll('input[name="lockMethod"]').forEach(input => {
    input.checked = input.value === method;
  });
}

function lockLabel(method) {
  return ({ none: "No lock", pin: "PIN", pattern: "Pattern" }[method] || "Lock");
}

function updateSecurityDialogUI() {
  const settings = getSettings();
  const hasExistingLock = Boolean(settings.security && settings.security.configured);
  const existingMethod = (settings.security && settings.security.lock_method) || "none";

  const method =
    (document.querySelector('#settingsDialog input[name="lockMethod"]:checked') || {}).value ||
    state.securityMode ||
    "pin";

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  const setHidden = (id, hidden) => {
    const el = document.getElementById(id);
    if (el) el.hidden = !!hidden;
  };

  setText(
    "securitySummaryTitle",
    hasExistingLock
      ? lockLabel(existingMethod) + " configured"
      : method === "pattern"
        ? "Create Pattern"
        : "Create PIN"
  );

  setText(
    "securitySummaryText",
    hasExistingLock
      ? "Enter your current credential, then set a new one."
      : method === "pattern"
        ? "Draw a pattern, confirm it, then Save Pattern."
        : "Enter New PIN and Confirm PIN, then Save PIN."
  );

  // Current credential depends on EXISTING lock type
  setHidden("securityCurrentLabel", !(hasExistingLock && existingMethod === "pin"));
  setHidden("securityCurrentSecret", !(hasExistingLock && existingMethod === "pin"));
  setHidden("securityCurrentPatternWrap", !(hasExistingLock && existingMethod === "pattern"));

  // New PIN fields
  setHidden("securityNewLabel", method !== "pin");
  setHidden("securityNewSecret", method !== "pin");
  setHidden("securityConfirmPinLabel", method !== "pin");
  setHidden("securityConfirmSecret", method !== "pin");

  // Pattern grids
  setHidden("securityPatternWrap", method !== "pattern");

  const saveBtn = document.getElementById("saveSecurityButton");
  if (saveBtn) {
    saveBtn.textContent = method === "pattern" ? "Save Pattern" : "Save PIN";
  }
}

function openSetLockDialog(method) {
  try {
    const settings = getSettings();
    state.securityMode = method === "pattern" ? "pattern" : "pin";

    ["securityCurrentSecret", "securityNewSecret", "securityConfirmSecret"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });

    state.securityCurrentPattern = [];
    state.securityNewPattern = [];
    state.securityConfirmPattern = [];

    document.querySelectorAll('#settingsDialog input[name="lockMethod"]').forEach((input) => {
      input.checked = input.value === state.securityMode;
    });

    const timeoutEl = document.getElementById("securityUnlockTimeout");
    if (timeoutEl) {
      timeoutEl.value = String(
        (settings.security && settings.security.unlock_timeout_minutes) || 20
      );
    }

    if (typeof renderPatternGrid === "function") {
      renderPatternGrid("securityCurrentPatternGrid", "security-current");
      renderPatternGrid("securityPatternGrid", "security-new");
      renderPatternGrid("securityPatternConfirmGrid", "security-confirm");
    }

    updateSecurityDialogUI();

    const dialog = document.getElementById("settingsDialog");
    if (!dialog) {
      toast("settingsDialog missing in index.html");
      return;
    }
    dialog.showModal();
    translateRenderedUi();
  } catch (err) {
    console.error(err);
    toast("Could not open lock dialog: " + (err && err.message ? err.message : err));
  }
}

function openSecurityDialog() {
  const settings = getSettings();
  const method =
    settings.security &&
    settings.security.configured &&
    settings.security.lock_method === "pattern"
      ? "pattern"
      : "pin";
  openSetLockDialog(method);
}

const PATTERN_MIN_LENGTH = 4;

function patternTargetStore(key) {
  return {
    vault: "vaultPattern",
    "security-current": "securityCurrentPattern",
    "security-new": "securityNewPattern",
    "security-confirm": "securityConfirmPattern"
  }[key];
}

function patternTargetGrid(key) {
  return {
    vault: "vaultPatternGrid",
    "security-current": "securityCurrentPatternGrid",
    "security-new": "securityPatternGrid",
    "security-confirm": "securityPatternConfirmGrid"
  }[key];
}

function canonicalizePattern(sequence) {
  const digits = String(sequence || "").replace(/[^1-9]/g, "").split("");
  const edge = {
    "1-3": "2", "3-1": "2",
    "1-7": "4", "7-1": "4",
    "3-9": "6", "9-3": "6",
    "7-9": "8", "9-7": "8",
    "1-9": "5", "9-1": "5",
    "3-7": "5", "7-3": "5",
    "2-8": "5", "8-2": "5",
    "4-6": "5", "6-4": "5"
  };
  const out = [];
  const seen = new Set();
  for (const d of digits) {
    const prev = out[out.length - 1];
    if (prev && prev !== d) {
      const mid = edge[`${prev}-${d}`];
      if (mid && !seen.has(mid)) {
        out.push(mid);
        seen.add(mid);
      }
    }
    if (!seen.has(d)) {
      out.push(d);
      seen.add(d);
    }
  }
  return out.join("");
}

function renderPatternGrid(containerId, key) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const store = patternTargetStore(key);
  const selected = state[store] || [];
  container.innerHTML = Array.from({ length: 9 }, (_, i) => {
    const digit = String(i + 1);
    return `<button type="button" class="pattern-dot ${selected.includes(digit) ? "active" : ""}" data-pattern-key="${key}" data-pattern-dot="${digit}" aria-label="Dot ${digit}"><span></span></button>`;
  }).join("");
}

function clearPattern(key) {
  const store = patternTargetStore(key);
  state[store] = [];
  renderPatternGrid(patternTargetGrid(key), key);
}

function pushPatternDigit(key, digit) {
  const store = patternTargetStore(key);
  const list = state[store];
  if (!list.includes(digit)) {
    list.push(digit);
    renderPatternGrid(patternTargetGrid(key), key);
  }
}

function setPatternFromString(key, value) {
  const store = patternTargetStore(key);
  state[store] = canonicalizePattern(value).split("");
  renderPatternGrid(patternTargetGrid(key), key);
}

async function setVaultPin(pin) {
  const result = await api("/api/security/lock", {
    method: "POST",
    body: JSON.stringify({
      lock_method: "pin",
      pin,
      protected_modules: getProtectedViews(),
      unlock_timeout_minutes: Number(document.getElementById("unlockTimeoutMinutes")?.value || 20)
    })
  });
  toast(result.ok ? "Security saved" : result.message || "Saved");
  clearTransientSensitiveState();
  await refreshPrivateData();
  setView("settings");
}

async function unlockVault(pin) {
  const result = await api("/api/security/unlock", { method: "POST", body: JSON.stringify({ secret: pin }) });
  toast(result.message);
  document.getElementById("vaultDialog").close();
  clearTransientSensitiveState();
  state.vaultAccessView = state.pendingVaultView || "profile";
  await refreshPrivateData();
  setView(state.pendingVaultView || "profile");
}

async function saveSettings() {
  const settings = getSettings();
  const notifications = {
    service_updates: document.getElementById("settingServiceUpdates")?.checked ?? true,
    broken_link_updates: document.getElementById("settingBrokenLinks")?.checked ?? true,
    important_alerts: document.getElementById("settingImportantAlerts")?.checked ?? true,
  };

  const protectedModules = Array.from(
    document.querySelectorAll(".protectedModule:checked")
  ).map((el) => el.value);

  // Keep whatever lock is already saved; do not invent PIN/pattern here
  const lockMethod = settings.security?.configured
    ? (settings.security.lock_method || "none")
    : "none";

  if (protectedModules.length && !settings.security?.configured) {
    toast("Set a PIN or Pattern first, then save protected modules.");
    return;
  }

  await api("/api/settings", {
    method: "PUT",
    body: JSON.stringify({
      notifications,
      lock_method: lockMethod,
      protected_modules: protectedModules,
      unlock_timeout_minutes: Number(
        document.getElementById("unlockTimeoutMinutes")?.value || 20
      ),
    }),
  });

  toast("Settings saved");
  clearTransientSensitiveState();
  await refreshPrivateData();
  setView("settings");
}
async function disableSecurity() {
  const settings = getSettings();
  if (!settings.security?.configured) {
    toast("No lock is configured");
    return;
  }

  // Prefer values from open security dialog; otherwise prompt
  let secret =
    document.getElementById("securityCurrentSecret")?.value ||
    state.securityCurrentPattern.join("") ||
    "";

  if (!secret) {
    secret = window.prompt(
      settings.security.lock_method === "pattern"
        ? "Enter current pattern sequence (e.g. 12369) to disable lock:"
        : "Enter current PIN to disable lock:"
    ) || "";
  }

  if (!secret) {
    toast("Current credential is required to disable lock");
    return;
  }

  const result = await api("/api/security/disable", {
    method: "DELETE",
    body: JSON.stringify({ secret }),
  });

  toast(result.ok ? "Lock disabled" : "Updated");
  clearTransientSensitiveState();
  const dialog = document.getElementById("settingsDialog");
  if (dialog?.open) dialog.close();
  await refreshPrivateData();
  setView("settings");
}

function openFeedback(type, serviceId = "") {
  if (!state.data.user) {
    openAuth();
    return;
  }
  state.feedbackType = type;
  state.activeServiceId = serviceId || state.activeServiceId || "";
  document.getElementById("feedbackTitle").textContent = type;
  document.getElementById("feedbackMessage").value = "";
  document.getElementById("feedbackDialog").showModal();
  translateRenderedUi();
}

function serviceIdForName(name) {
  const wanted = String(name || "").trim().toLowerCase();
  if (!wanted) return "";
  const normalize = value => String(value || "").toLowerCase().replace(/[^a-z0-9\u0b80-\u0bff]+/g, " ").trim();
  const alias = value => normalize(value).replace(/\b(aadhar|adhar)\b/g, "aadhaar");
  const wantedAlias = alias(wanted);
  const service = (state.data.services || []).find(item => alias(item.name) === wantedAlias)
    || (state.data.services || []).find(item => alias(item.name).includes(wantedAlias) || wantedAlias.includes(alias(item.name)));
  return service?.id || "";
}

function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}

function startVoiceSearch() {
  const dialog = document.getElementById("voiceSearchDialog");
  if (!dialog) return;
  document.getElementById("voiceSearchStatus").textContent = "Mic is off.";
  document.getElementById("voiceMicToggle").textContent = "🎤 Mic On";
  dialog.showModal();
  translateRenderedUi();
}

function stopVoiceSearch() {
  if (state.voiceRecognition) {
    try { state.voiceRecognition.stop(); } catch (_) {}
    state.voiceRecognition = null;
  }
  const status = document.getElementById("voiceSearchStatus");
  const button = document.getElementById("voiceMicToggle");
  if (status) status.textContent = "Mic is off.";
  if (button) button.textContent = "🎤 Mic On";
}

function startVoiceRecognition() {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    toast("Voice search is not supported in this browser.");
    return;
  }
  stopVoiceSearch();
  const rec = new Recognition();
  state.voiceRecognition = rec;
  rec.lang = state.lang === "ta" ? "ta-IN" : "en-IN";
  rec.interimResults = false;
  rec.onstart = () => {
    const status = document.getElementById("voiceSearchStatus");
    const button = document.getElementById("voiceMicToggle");
    if (status) status.textContent = "Listening...";
    if (button) button.textContent = "🎤 Mic Off";
  };
  rec.onresult = event => {
    const text = event.results[0][0].transcript || "";
    const search = document.getElementById("globalSearch");
    state.directoryFilters.q = text;
    if (search) {
      search.value = text;
      search.focus();
    }
    setView("directory");
    renderDirectory();
    const status = document.getElementById("voiceSearchStatus");
    if (status) status.textContent = `Heard: ${text}`;
  };
  rec.onerror = () => {
    const status = document.getElementById("voiceSearchStatus");
    if (status) status.textContent = "Could not hear clearly. Please try again.";
    stopVoiceSearch();
  };
  rec.onend = () => {
    const button = document.getElementById("voiceMicToggle");
    const status = document.getElementById("voiceSearchStatus");
    if (button) button.textContent = "🎤 Mic On";
    if (status && status.textContent === "Listening...") status.textContent = "Mic is off.";
    state.voiceRecognition = null;
  };
  rec.start();
}

function openAi() {
  const panel = document.getElementById("aiPanel");
  if (!panel.classList.contains("open")) {
    document.getElementById("aiLog").innerHTML = "";
    document.getElementById("aiText").value = "";
  }
  panel.classList.add("open");
  panel.setAttribute("aria-hidden", "false");
  updateAiVoiceButton();
  document.getElementById("aiText").focus();
}

function closeAi() {
  if (state.aiVoiceActive) stopAiVoice(false);
  const panel = document.getElementById("aiPanel");
  panel.classList.remove("open");
  panel.setAttribute("aria-hidden", "true");
}

function updateAiVoiceButton(listening = state.aiVoiceActive) {
  const button = document.getElementById("aiMicButton");
  if (!button) return;
  button.classList.toggle("is-listening", Boolean(listening));
  button.setAttribute("aria-pressed", String(Boolean(listening)));
  const label = listening ? t("voiceStop") : t("voiceStart");
  button.setAttribute("aria-label", label);
  button.title = label;
  button.textContent = listening ? "■" : "🎙";
  const input = document.getElementById("aiText");
  if (input && !listening) input.placeholder = t("aiPlaceholder");
}

function stopAiVoice(submit = true) {
  state.aiVoiceShouldSubmit = Boolean(submit);
  state.aiVoiceActive = false;
  const recognition = state.aiVoiceRecognition;
  if (recognition) {
    try { recognition.stop(); } catch (_) {}
  } else {
    updateAiVoiceButton(false);
  }
}

function addAiBubble(message, who = "ai") {
  const log = document.getElementById("aiLog");
  const bubble = document.createElement("div");
  bubble.className = `ai-bubble ${who === "user" ? "user" : ""}`;
  if (who === "user") {
    bubble.textContent = message;
  } else {
    const text = document.createElement("span");
    text.className = "ai-answer-text";
    text.textContent = message;
    const speak = document.createElement("button");
    speak.type = "button";
    speak.className = "ai-speak-button";
    speak.dataset.aiSpeak = "true";
    speak.title = t("readAnswer");
    speak.setAttribute("aria-label", t("readAnswer"));
    speak.textContent = "🔊";
    bubble.append(text, speak);
  }
  log.appendChild(bubble);
  log.scrollTop = log.scrollHeight;
}

function toggleAiSpeech(button) {
  if (!("speechSynthesis" in window)) {
    toast(state.lang === "ta" ? "இந்த உலாவியில் குரல் வாசிப்பு ஆதரிக்கப்படவில்லை." : "Speech playback is not supported in this browser.");
    return;
  }
  const bubble = button.closest(".ai-bubble");
  const text = bubble?.querySelector(".ai-answer-text")?.textContent || "";
  if (!text) return;
  if (window.speechSynthesis.speaking && button.classList.contains("is-speaking")) {
    window.speechSynthesis.cancel();
    button.classList.remove("is-speaking");
    button.textContent = "🔊";
    button.title = t("readAnswer");
    button.setAttribute("aria-label", t("readAnswer"));
    return;
  }
  document.querySelectorAll(".ai-speak-button.is-speaking").forEach(item => {
    item.classList.remove("is-speaking");
    item.textContent = "🔊";
    item.title = t("readAnswer");
    item.setAttribute("aria-label", t("readAnswer"));
  });
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = state.lang === "ta" ? "ta-IN" : "en-IN";
  utterance.onend = () => {
    button.classList.remove("is-speaking");
    button.textContent = "🔊";
    button.title = t("readAnswer");
    button.setAttribute("aria-label", t("readAnswer"));
  };
  button.classList.add("is-speaking");
  button.textContent = "■";
  button.title = t("stopReading");
  button.setAttribute("aria-label", t("stopReading"));
  window.speechSynthesis.speak(utterance);
}

function findBestService(question) {
  const q = question.toLowerCase();
  const synonyms = {
    chida: "chitta",
    chita: "chitta",
    patta: "patta",
    water: "water",
    birth: "birth certificate",
    death: "death certificate",
    tax: "tax",
    drainage: "drainage",
    sewer: "sewer",
    trade: "trade license",
    building: "building approval",
    complaint: "complaint"
  };
  const expanded = `${q} ${Object.entries(synonyms).filter(([k]) => q.includes(k)).map(([, v]) => v).join(" ")}`;
  let best = null;
  let score = 0;
  (state.data.services || []).forEach(service => {
    const hay = `${service.name} ${service.description} ${service.documents} ${service.department} ${(service.tags || []).join(" ")}`.toLowerCase();
    let current = 0;
    expanded.split(/\s+/).filter(Boolean).forEach(word => {
      if (hay.includes(word)) current += word.length > 3 ? 2 : 1;
    });
    if (current > score) {
      best = service;
      score = current;
    }
  });
  return best;
}

function aiAnswer(question) {
  const service = findBestService(question);
  const lower = question.toLowerCase();
  if (!service) {
    return "I can answer only from this gateway catalog. Try asking about Patta, Chitta, water connection, property tax, birth certificate, complaints, trade license, building approval or schemes.";
  }
  const wantsDocs = /document|docs|needed|required|தேவை|ஆவண|apply|application/i.test(question);
  const wantsLink = /link|where|official|apply|எங்கே|இணைப்பு/i.test(question);
  const parts = [];
  parts.push(`${service.name} is handled under ${service.department}.`);
  if (wantsDocs || lower.includes("chitta") || lower.includes("chida")) {
    parts.push(`Documents / details guidance: ${service.documents}`);
    parts.push(`Eligibility: ${service.eligibility}`);
  }
  if (wantsLink || true) {
    parts.push(`Official website: ${service.officialWebsite}`);
  }
  return parts.join("\n");
}

function askAi(raw = "") {
  const input = document.getElementById("aiText");
  const question = (raw || input.value || "").trim();
  if (!question) return;
  openAi();
  addAiBubble(question, "user");
  input.value = "";
  const answer = aiAnswer(question);
  addAiBubble(answer, "ai");
}

function startAiVoice() {
  if (state.aiVoiceActive) {
    stopAiVoice(true);
    return;
  }
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    toast("Voice input is not supported in this browser.");
    return;
  }
  const rec = new Recognition();
  state.aiVoiceRecognition = rec;
  state.aiVoiceActive = true;
  state.aiVoiceShouldSubmit = false;
  state.aiVoiceTranscript = "";
  rec.lang = state.lang === "ta" ? "ta-IN" : "en-IN";
  rec.continuous = true;
  rec.interimResults = true;
  rec.onstart = () => {
    updateAiVoiceButton(true);
    const input = document.getElementById("aiText");
    if (input) input.placeholder = t("voiceListening");
  };
  rec.onresult = event => {
    let transcript = "";
    for (let index = 0; index < event.results.length; index += 1) {
      transcript += `${event.results[index][0].transcript} `;
    }
    state.aiVoiceTranscript = transcript.trim();
    const input = document.getElementById("aiText");
    if (input) input.value = state.aiVoiceTranscript;
  };
  rec.onerror = event => {
    if (event.error === "aborted") return;
    state.aiVoiceShouldSubmit = false;
    state.aiVoiceActive = false;
    state.aiVoiceRecognition = null;
    updateAiVoiceButton(false);
    toast("Could not hear clearly. Please try again.");
  };
  rec.onend = () => {
    if (state.aiVoiceActive) {
      // Some browsers end recognition after a short silence even in
      // continuous mode. Restart while the user is still recording.
      try { rec.start(); } catch (_) {}
      return;
    }
    const transcript = state.aiVoiceTranscript.trim();
    const shouldSubmit = state.aiVoiceShouldSubmit;
    state.aiVoiceRecognition = null;
    state.aiVoiceShouldSubmit = false;
    state.aiVoiceTranscript = "";
    updateAiVoiceButton(false);
    if (shouldSubmit && transcript) askAi(transcript);
  };
  try {
    rec.start();
  } catch (_) {
    state.aiVoiceActive = false;
    state.aiVoiceRecognition = null;
    updateAiVoiceButton(false);
    toast("Could not start voice input. Please try again.");
  }
}

async function scanQr() {
  if (!("BarcodeDetector" in window)) {
    toast("QR scan needs Chrome/Edge BarcodeDetector support. On unsupported browsers, type or paste the notice text/link into search.");
    document.getElementById("qrFile").click();
    return;
  }
  document.getElementById("qrFile").click();
}

async function handleQrFile(file) {
  if (!file || !("BarcodeDetector" in window)) return;
  try {
    const detector = new BarcodeDetector({ formats: ["qr_code"] });
    const bitmap = await createImageBitmap(file);
    const codes = await detector.detect(bitmap);
    if (!codes.length) {
      toast("No QR code found.");
      return;
    }
    const value = codes[0].rawValue;
    if (value.startsWith("http://") || value.startsWith("https://")) {
      window.open(value, "_blank", "noopener");
    } else {
      document.getElementById("globalSearch").value = value;
      setView("directory");
      renderDirectory();
    }
  } catch (err) {
    toast("Could not scan QR image.");
  }
}

async function requestNotifications() {
  if (!("Notification" in window)) {
    toast("Browser notifications are not supported.");
    return;
  }
  const permission = await Notification.requestPermission();
  if (permission === "granted") {
    new Notification("TN Local Service Gateway", { body: "Gateway update notifications are enabled." });
  } else {
    toast("Notification permission was not granted.");
  }
}

async function shareService(serviceId) {
  const service = getService(serviceId);
  if (!service) return;
  const text = `${service.name}: ${service.officialWebsite}`;
  if (navigator.share) {
    await navigator.share({ title: service.name, text, url: service.officialWebsite });
  } else {
    await navigator.clipboard.writeText(text);
    toast("Service link copied");
  }
}

function currentProfileFromForm() {
  const form = document.getElementById("profileForm");
  if (!form) return state.data.profile || {};
  return Object.fromEntries(new FormData(form).entries());
}

function buildProfileText(serviceId = "") {
  const profile = currentProfileFromForm();
  const service = serviceId ? getService(serviceId) : null;
  const lines = [];
  lines.push("Tamil Nadu Local Government Service Gateway - Form Assist Copy");
  lines.push("Use these details only when you manually fill the official government website.");
  lines.push("This gateway does not submit applications or payments.");
  if (service) {
    lines.push("");
    lines.push(`Service: ${service.name}`);
    lines.push(`Official Department: ${service.department}`);
    lines.push(`Official Website: ${service.officialWebsite}`);
    lines.push(`Required Documents Guidance: ${service.documents}`);
  }
  lines.push("");
  lines.push("Saved Citizen Details");
  const labels = {
    full_name: "Full name",
    tamil_name: "Name in Tamil",
    date_of_birth: "Date of birth",
    gender: "Gender",
    phone: "Phone",
    email: "Email",
    aadhaar_last4: "Aadhaar last 4 digits",
    guardian_name: "Father / Mother / Guardian",
    door_no: "Door number",
    street: "Street",
    village_town: "Village / Town",
    local_body: "Local body",
    district: "District",
    taluk: "Taluk",
    pincode: "Pincode",
    notes: "Notes"
  };
  Object.entries(labels).forEach(([key, label]) => {
    const value = profile[key];
    if (value) lines.push(`${label}: ${value}`);
  });
  if (!Object.keys(labels).some(key => profile[key])) {
    lines.push("No profile details saved yet.");
  }
  const docs = state.data.documents || [];
  lines.push("");
  lines.push("Saved Document Checklist");
  if (docs.length) {
    docs.forEach(doc => {
      lines.push(`- ${doc.document_type}`);
      if (doc.document_number_hint) lines.push(`  Reference hint: ${doc.document_number_hint}`);
      if (doc.file_location_note) lines.push(`  File location note: ${doc.file_location_note}`);
      if (doc.issuing_authority) lines.push(`  Issuing authority: ${doc.issuing_authority}`);
      if (doc.expiry_date) lines.push(`  Expiry date: ${doc.expiry_date}`);
      if (doc.notes) lines.push(`  Notes: ${doc.notes}`);
    });
  } else {
    lines.push("No document checklist items saved yet.");
  }
  return lines.join("\n");
}

async function copyProfile(serviceId = "") {
  if (!state.data.user) {
    openAuth();
    return;
  }
  const text = buildProfileText(serviceId);
  try {
    await navigator.clipboard.writeText(text);
    toast(serviceId ? "Service checklist and profile copied" : "Profile details copied");
  } catch (err) {
    toast("Clipboard access was blocked. Open Profile Vault and copy manually.");
  }
}

function downloadProfile() {
  if (!state.data.user) {
    openAuth();
    return;
  }
  const blob = new Blob([buildProfileText()], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "tn-local-gateway-profile-assist.txt";
  link.click();
  URL.revokeObjectURL(url);
}

async function copyDocuments() {
  if (!state.data.user) {
    openAuth();
    return;
  }
  try {
    const docs = (state.data.documents || []).map(doc => {
      return [
        doc.document_type,
        doc.document_number_hint ? `Reference: ${doc.document_number_hint}` : "",
        doc.file_location_note ? `File: ${doc.file_location_note}` : "",
        doc.issuing_authority ? `Authority: ${doc.issuing_authority}` : "",
        doc.expiry_date ? `Expiry: ${doc.expiry_date}` : "",
        doc.notes || ""
      ].filter(Boolean).join(" | ");
    }).join("\n");
    await navigator.clipboard.writeText(docs || "No document checklist items saved yet.");
    toast("Document checklist copied");
  } catch (err) {
    toast("Clipboard access was blocked.");
  }
}

async function saveProfile(form) {
  const payload = Object.fromEntries(new FormData(form).entries());
  const result = await api("/api/profile", { method: "POST", body: JSON.stringify(payload) });
  toast(result.message);
  state.data.profile = result.profile || null;
  renderProfile();
  setView("profile");
}

async function saveAccount(form) {
  const payload = Object.fromEntries(new FormData(form).entries());
  const id = form.querySelector('[name="id"]')?.value || state.selectedPortalAccount?.id || "";
  if (id) payload.id = id;
  const result = await api("/api/portal-account", { method: "POST", body: JSON.stringify(payload) });
  toast(result.message);
  if (result.account) {
    const existing = (state.data.portalAccounts || []).filter(item => String(item.id) !== String(result.account.id));
    state.data.portalAccounts = [...existing, result.account];
  }
  form.reset();
  clearPortalAccountSelection();
  renderAccounts();
  setView("accounts");
}

async function saveDocument(form) {
  const payload = Object.fromEntries(new FormData(form).entries());
  const id = form.querySelector('[name="id"]')?.value || state.selectedDocument?.id || "";
  if (id) payload.id = id;
  const fileInput = form.querySelector('input[name="document_file"]');
  const file = fileInput && fileInput.files && fileInput.files[0];
  if (file) {
    if (file.size > 5 * 1024 * 1024) {
      throw new Error("File is too large. Maximum size is 5 MB.");
    }
    payload.original_filename = file.name;
    payload.file_mime = file.type;
    payload.file_data = await readFileAsDataUrl(file);
  }
  const result = await api("/api/document", { method: "POST", body: JSON.stringify(payload) });
  toast(result.message);
  if (result.document) {
    const existing = (state.data.documents || []).filter(item => String(item.id) !== String(result.document.id));
    state.data.documents = [...existing, result.document];
  }
  form.reset();
  clearDocumentSelection();
  renderDocuments();
  setView("documents");
}

function clearPortalAccountSelection() {
  state.selectedPortalAccount = null;
  ["portalAccountId", "portalNameInput", "portalUrlInput", "portalUsernameInput", "portalPasswordHintInput", "portalNotesInput"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  const status = document.getElementById("portalAccountStatusInput");
  if (status) status.value = "Not created";
}

function clearDocumentSelection() {
  state.selectedDocument = null;
  ["documentId", "documentTypeInput", "documentNumberHintInput", "documentFileLocationInput", "documentAuthorityInput", "documentExpiryInput", "documentNotesInput"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  const preview = document.getElementById("documentPreviewBox");
  if (preview) preview.innerHTML = "";
}

async function savePortalAccountDialog() {
  const payload = {
    id: document.getElementById("portalAccountId")?.value || "",
    portal_name: document.getElementById("portalNameInput")?.value || "",
    official_url: document.getElementById("portalUrlInput")?.value || "",
    username: document.getElementById("portalUsernameInput")?.value || "",
    password_hint: document.getElementById("portalPasswordHintInput")?.value || "",
    account_status: document.getElementById("portalAccountStatusInput")?.value || "Not created",
    notes: document.getElementById("portalNotesInput")?.value || ""
  };
  const result = await api("/api/portal-account", { method: "POST", body: JSON.stringify(payload) });
  toast(result.message);
  if (result.account) {
    const existing = (state.data.portalAccounts || []).filter(item => String(item.id) !== String(result.account.id));
    state.data.portalAccounts = [...existing, result.account];
  }
  clearPortalAccountSelection();
  document.getElementById("portalAccountDialog").close();
  renderAccounts();
  setView("accounts");
}

async function saveDocumentDialog() {
  const payload = {
    id: document.getElementById("documentId")?.value || "",
    document_type: document.getElementById("documentTypeInput")?.value || "",
    document_number_hint: document.getElementById("documentNumberHintInput")?.value || "",
    file_location_note: document.getElementById("documentFileLocationInput")?.value || "",
    issuing_authority: document.getElementById("documentAuthorityInput")?.value || "",
    expiry_date: document.getElementById("documentExpiryInput")?.value || "",
    notes: document.getElementById("documentNotesInput")?.value || ""
  };
  const result = await api("/api/document", { method: "POST", body: JSON.stringify(payload) });
  toast(result.message);
  if (result.document) {
    const existing = (state.data.documents || []).filter(item => String(item.id) !== String(result.document.id));
    state.data.documents = [...existing, result.document];
  }
  clearDocumentSelection();
  document.getElementById("documentDialog").close();
  renderDocuments();
  setView("documents");
}

function openVoiceSearchDialog() {
  startVoiceSearch();
}

function openPortalAccountById(id, mode = "view") {
  const account = (state.data.portalAccounts || []).find(item => String(item.id) === String(id));
  if (account) openPortalAccountModal(account, mode);
}

function openDocumentById(id, mode = "view") {
  const doc = (state.data.documents || []).find(item => String(item.id) === String(id));
  if (doc) openDocumentModal(doc, mode);
}

function openPortalAccountModal(account, mode = "view") {
  state.selectedPortalAccount = account || null;
  const title = document.getElementById("portalDialogTitle");
  const sub = document.getElementById("portalDialogSub");
  const idInput = document.getElementById("portalAccountId");
  const name = document.getElementById("portalNameInput");
  const url = document.getElementById("portalUrlInput");
  const username = document.getElementById("portalUsernameInput");
  const hint = document.getElementById("portalPasswordHintInput");
  const status = document.getElementById("portalAccountStatusInput");
  const notes = document.getElementById("portalNotesInput");
  const openBtn = document.getElementById("portalOpenButton");
  const saveBtn = document.getElementById("portalSaveButton");
  if (!account) return;
  if (idInput) idInput.value = account.id || "";
  if (name) name.value = account.portal_name || "";
  if (url) url.value = account.official_url || "";
  if (username) username.value = account.username || "";
  if (hint) hint.value = account.password_hint || "";
  if (status) status.value = account.account_status || "Not created";
  if (notes) notes.value = account.notes || "";
  if (title) title.textContent = mode === "edit" ? "Edit Portal Note" : "View Portal Note";
  if (sub) sub.textContent = mode === "edit" ? "Edit and save the saved portal account note." : "Review the saved portal account note.";
  const locked = mode !== "edit";
  [name, url, username, hint, status, notes].forEach(el => { if (el) el.readOnly = locked; if (el && el.tagName === "SELECT") el.disabled = locked; });
  if (saveBtn) saveBtn.hidden = locked;
  if (openBtn) openBtn.hidden = !account.official_url;
  document.getElementById("portalAccountDialog").showModal();
  translateRenderedUi();
}

function openDocumentModal(doc, mode = "view") {
  state.selectedDocument = doc || null;
  const title = document.getElementById("documentDialogTitle");
  const sub = document.getElementById("documentDialogSub");
  const idInput = document.getElementById("documentId");
  const type = document.getElementById("documentTypeInput");
  const num = document.getElementById("documentNumberHintInput");
  const loc = document.getElementById("documentFileLocationInput");
  const auth = document.getElementById("documentAuthorityInput");
  const expiry = document.getElementById("documentExpiryInput");
  const notes = document.getElementById("documentNotesInput");
  const preview = document.getElementById("documentPreviewBox");
  const openBtn = document.getElementById("documentOpenButton");
  const downloadBtn = document.getElementById("documentDownloadButton");
  const saveBtn = document.getElementById("documentSaveButton");
  if (!doc) return;
  if (idInput) idInput.value = doc.id || "";
  if (type) type.value = doc.document_type || "";
  if (num) num.value = doc.document_number_hint || "";
  if (loc) loc.value = doc.file_location_note || "";
  if (auth) auth.value = doc.issuing_authority || "";
  if (expiry) expiry.value = doc.expiry_date || "";
  if (notes) notes.value = doc.notes || "";
  if (title) title.textContent = mode === "edit"
    ? `Edit ${doc.document_type || "Document"}`
    : (doc.document_type || "Document");
  if (sub) sub.textContent = mode === "edit" ? "Edit and save the document details." : "View the uploaded file and saved details.";
  const locked = mode !== "edit";
  [type, num, loc, auth, expiry, notes].forEach(el => { if (el) el.readOnly = locked; });
  if (saveBtn) saveBtn.hidden = locked;
  const fileUrl = doc.stored_filename ? `/api/document-file/${encodeURIComponent(doc.id)}` : "";
  const downloadUrl = doc.stored_filename ? `/api/document-file/${encodeURIComponent(doc.id)}?download=1` : "";
  if (openBtn) {
    openBtn.hidden = !fileUrl;
    openBtn.onclick = () => { if (fileUrl) window.open(fileUrl, "_blank", "noopener"); };
  }
  if (downloadBtn) {
    downloadBtn.hidden = !downloadUrl;
    downloadBtn.onclick = () => { if (downloadUrl) window.open(downloadUrl, "_blank", "noopener"); };
  }
  if (preview) {
    preview.innerHTML = fileUrl ? `
      <div class="file-preview-frame">
        ${/image\//i.test(doc.file_mime || "") ? `<img src="${esc(fileUrl)}" alt="${esc(doc.original_filename || doc.document_type)}">` : `<iframe src="${esc(fileUrl)}" title="Document preview"></iframe>`}
      </div>
    ` : `<div class="empty">No uploaded file is attached to this document note.</div>`;
  }
  document.getElementById("documentDialog").showModal();
  translateRenderedUi();
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read selected file."));
    reader.readAsDataURL(file);
  });
}

document.addEventListener("click", async event => {
    // Set PIN / Set Pattern (use closest so clicks on inner text still work)
   const setPinBtn = event.target.closest("#setPinButton");
  if (setPinBtn) {
    event.preventDefault();
    openSetLockDialog("pin");
    return;
  }

  const setPatternBtn = event.target.closest("#setPatternButton");
  if (setPatternBtn) {
    event.preventDefault();
    openSetLockDialog("pattern");
    return;
  }

  const changeLockBtn = event.target.closest("#openSecurityDialogButton");
  if (changeLockBtn) {
    event.preventDefault();
    openSecurityDialog();
    return;
  }
  if (event.target.name === "settingsLockMethod") {
      if (event.target.id === "setPinButton") {
    openSetLockDialog("pin");
    return;
  }
  if (event.target.id === "setPatternButton") {
    openSetLockDialog("pattern");
    return;
  }
  const method = event.target.value;
  if (method === "pin" || method === "pattern") {
    openSecurityDialog();
  }
}
function openSecurityDialog() {
  const settings = getSettings();
  const method = settings.security?.configured
    ? (settings.security.lock_method || "pin")
    : "pin";
  openSetLockDialog(method);
}
function openSetLockDialog(method) {
  try {
    const settings = getSettings();
    state.securityMode = method === "pattern" ? "pattern" : "pin";

    // Clear inputs safely
    ["securityCurrentSecret", "securityNewSecret", "securityConfirmSecret"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    state.securityCurrentPattern = [];
    state.securityNewPattern = [];
    state.securityConfirmPattern = [];

    // Select hidden radio inside dialog
    document.querySelectorAll('#settingsDialog input[name="lockMethod"]').forEach((input) => {
      input.checked = input.value === state.securityMode;
    });

    const timeoutEl = document.getElementById("securityUnlockTimeout");
    if (timeoutEl) {
      timeoutEl.value = String(settings.security?.unlock_timeout_minutes || 20);
    }

    if (typeof renderPatternGrid === "function") {
      renderPatternGrid("securityCurrentPatternGrid", "security-current");
      renderPatternGrid("securityPatternGrid", "security-new");
      renderPatternGrid("securityPatternConfirmGrid", "security-confirm");
    }

    if (typeof updateSecurityDialogUI === "function") {
      updateSecurityDialogUI();
    }

    const dialog = document.getElementById("settingsDialog");
    if (!dialog) {
      toast("settingsDialog not found in index.html");
      return;
    }
    dialog.showModal();
    translateRenderedUi();
  } catch (err) {
    console.error(err);
    toast("Could not open lock dialog: " + (err.message || err));
  }
}

function openSecurityDialog() {
  const settings = getSettings();
  const method =
    settings.security?.configured && settings.security?.lock_method === "pattern"
      ? "pattern"
      : "pin";
  openSetLockDialog(method);
}
  const nav = event.target.closest("[data-view]");
  if (nav) setView(nav.dataset.view);

  const jump = event.target.closest("[data-view-jump]");
  if (jump) setView(jump.dataset.viewJump);

  const authTab = event.target.closest("[data-auth-tab]");
  if (authTab) {
    setAuthMode(authTab.dataset.authTab);
    resetAuthForms();
  }

  const togglePassword = event.target.closest("[data-toggle-password]");
  if (togglePassword) {
    const input = document.getElementById(togglePassword.dataset.togglePassword);
    input.type = input.type === "password" ? "text" : "password";
    updatePasswordToggle(togglePassword);
  }

  const patternDot = event.target.closest("[data-pattern-dot]");
  if (patternDot) {
    const key = patternDot.dataset.patternKey;
    pushPatternDigit(key, patternDot.dataset.patternDot);
  }

  const clearPatternButton = event.target.closest("[data-clear-pattern]");
  if (clearPatternButton) {
    clearPattern(clearPatternButton.dataset.clearPattern);
  }

  const categoryJump = event.target.closest("[data-category-jump]");
  if (categoryJump) {
    document.getElementById("categoryFilter").value = categoryJump.dataset.categoryJump;
    setView("directory");
    renderDirectory();
  }

  const service = event.target.closest("[data-service]");
  if (service) openService(service.dataset.service);

  const official = event.target.closest("[data-open-official]");
  if (official) openOfficial(official.dataset.openOfficial);

  const urlButton = event.target.closest("[data-url]");
  if (urlButton) window.open(urlButton.dataset.url, "_blank", "noopener");

  const aiUrlButton = event.target.closest("[data-open-ai-url]");
  if (aiUrlButton) window.open(aiUrlButton.dataset.openAiUrl, "_blank", "noopener");

  if (event.target.id === "openDigiLockerButton") openDigiLocker();

  const bookmark = event.target.closest("[data-bookmark]");
  if (bookmark) {
    await toggleBookmark(bookmark.dataset.bookmark);
  }

  const share = event.target.closest("[data-share]");
  if (share) shareService(share.dataset.share);

  const copyProfileButton = event.target.closest("[data-copy-profile]");
  if (copyProfileButton) copyProfile();

  const copyServiceProfile = event.target.closest("[data-copy-service-profile]");
  if (copyServiceProfile) copyProfile(copyServiceProfile.dataset.copyServiceProfile);

  const downloadProfileButton = event.target.closest("[data-download-profile]");
  if (downloadProfileButton) downloadProfile();

  const copyDocumentsButton = event.target.closest("[data-copy-documents]");
  if (copyDocumentsButton) copyDocuments();

  const deleteAccount = event.target.closest("[data-delete-account]");
  if (deleteAccount) {
    await api("/api/delete-portal-account", { method: "POST", body: JSON.stringify({ id: deleteAccount.dataset.deleteAccount }) });
    toast("Portal note deleted");
    state.data.portalAccounts = (state.data.portalAccounts || []).filter(item => String(item.id) !== String(deleteAccount.dataset.deleteAccount));
    renderAccounts();
    setView("accounts");
  }

  const deleteDocument = event.target.closest("[data-delete-document]");
  if (deleteDocument) {
    await api("/api/delete-document", { method: "POST", body: JSON.stringify({ id: deleteDocument.dataset.deleteDocument }) });
    toast("Document note deleted");
    state.data.documents = (state.data.documents || []).filter(item => String(item.id) !== String(deleteDocument.dataset.deleteDocument));
    renderDocuments();
    setView("documents");
  }

  const feedback = event.target.closest("[data-feedback-type]");
  if (feedback) openFeedback(feedback.dataset.feedbackType, feedback.dataset.feedbackService || "");

  if (event.target.id === "loginOpen" || event.target.id === "loginFromPrompt") openAuth("login");
  if (event.target.id === "signupOpen") openAuth("signup");
  if (event.target.id === "closeServiceDialog") document.getElementById("serviceDialog").close();
  if (event.target.id === "voiceSearchButton") startVoiceSearch();
  if (event.target.id === "aiModeButton" || event.target.id === "dashboardAiButton") openAi();
  if (event.target.id === "closeAi") closeAi();
  if (event.target.id === "aiAskButton") askAi();
  if (event.target.id === "aiMicButton") startAiVoice();
  const aiSpeakButton = event.target.closest("[data-ai-speak]");
  if (aiSpeakButton) toggleAiSpeech(aiSpeakButton);
  if (event.target.id === "qrButton") scanQr();
  if (event.target.id === "notifyButton") requestNotifications();
  if (event.target.id === "darkModeButton") {
    state.dark = !state.dark;
    localStorage.setItem("gateway_dark", String(state.dark));
    applyPreferences();
  }

  if (event.target.id === "logoutButton") {
    await api("/api/logout", { method: "POST", body: "{}" });
    resetAuthForms();
    clearTransientSensitiveState();
    clearPrivateSessionState();
    toast("Logged out");
    // The local session payload has already been cleared above.
  }

  if (event.target.id === "googleLoginButton" || event.target.id === "googleLoginButtonSignup") {
    const mode = event.target.id === "googleLoginButtonSignup" ? "register" : "login";
    window.location.href = `/api/auth/google?mode=${mode}`;
  }

  if (event.target.id === "forgotPasswordButton") {
    document.getElementById("forgotEmail").value = "";
    document.getElementById("forgotDialog").showModal();
  }

  if (event.target.id === "unlockVaultButton") {
    try {
      await unlockVault(currentSecuritySecret());
    } catch (err) {
      toast(err.message);
    }
  }

  if (event.target.id === "saveSettingsButton") {
    try {
      await saveSettings();
    } catch (err) {
      toast(err.message);
    }
  }

  if (event.target.id === "setPinButton") {
    openSetLockDialog("pin");
    return;
  }

  if (event.target.id === "setPatternButton") {
    openSetLockDialog("pattern");
    return;
  }

  if (event.target.id === "openSecurityDialogButton") {
    openSecurityDialog();
    return;
  }

  if (event.target.dataset.openSecurityDialog) {
    openSecurityDialog();
  }

   if (event.target.id === "saveSecurityButton" || event.target.closest("#saveSecurityButton")) {
    try {
      const settings = getSettings();
      const lockMethod =
        (document.querySelector('#settingsDialog input[name="lockMethod"]:checked') || {}).value ||
        state.securityMode ||
        "pin";

      const existingMethod = (settings.security && settings.security.lock_method) || "none";
      const hasExisting = Boolean(settings.security && settings.security.configured);

      const currentSecret =
        existingMethod === "pattern"
          ? (state.securityCurrentPattern || []).join("")
          : ((document.getElementById("securityCurrentSecret") || {}).value || "");

      const newSecret =
        lockMethod === "pattern"
          ? (state.securityNewPattern || []).join("")
          : ((document.getElementById("securityNewSecret") || {}).value || "").trim();

      const confirmSecret =
        lockMethod === "pattern"
          ? (state.securityConfirmPattern || []).join("")
          : ((document.getElementById("securityConfirmSecret") || {}).value || "").trim();

      if (lockMethod === "pin") {
        if (newSecret.length < 4) {
          toast("PIN must be at least 4 digits");
          return;
        }
        if (newSecret !== confirmSecret) {
          toast("PIN and Confirm PIN do not match");
          return;
        }
      }

      if (lockMethod === "pattern") {
        if (newSecret.length < 4) {
          toast("Pattern must use at least 4 dots");
          return;
        }
        if (newSecret !== confirmSecret) {
          toast("Pattern and Confirm Pattern do not match");
          return;
        }
      }

      if (hasExisting && !currentSecret) {
        toast("Enter your current " + (existingMethod === "pattern" ? "pattern" : "PIN"));
        return;
      }

      const protectedModules = Array.from(
        document.querySelectorAll(".protectedModule:checked")
      ).map((el) => el.value);

      const payload = {
        lock_method: lockMethod,
        protected_modules: protectedModules,
        unlock_timeout_minutes: Number(
          (document.getElementById("unlockTimeoutMinutes") || {}).value ||
          (document.getElementById("securityUnlockTimeout") || {}).value ||
          20
        ),
        new_secret: newSecret,
        confirm_secret: confirmSecret,
      };
      if (hasExisting) payload.current_secret = currentSecret;

      const result = await api("/api/security/lock", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      toast(lockMethod === "pattern" ? "Pattern saved" : "PIN saved");
      const dialog = document.getElementById("settingsDialog");
      if (dialog) dialog.close();
      await refreshPrivateData();
      setView("settings");
    } catch (err) {
      toast(err.message || "Could not save lock");
    }
    return;
  }

  if (event.target.name === "lockMethod") {
    state.securityMode = event.target.value;
    updateSecurityDialogUI();
  }

  if (event.target.name === "settingsLockMethod") {
    // Keep the page selection in sync without changing the layout or behavior elsewhere.
  }

  if (event.target.id === "disableSecurityButton") {
    try {
      await disableSecurity();
    } catch (err) {
      toast(err.message);
    }
  }

  const setVault = event.target.closest("[data-set-vault-pin]");
  if (setVault) {
    try {
      await setVaultPin(document.getElementById("newVaultPin").value);
    } catch (err) {
      toast(err.message);
    }
  }

  const unlockVaultButton = event.target.closest("[data-unlock-vault]");
  if (unlockVaultButton) openVault();
});

["authDialog", "forgotDialog", "vaultDialog", "settingsDialog"].forEach(id => {
  const dialog = document.getElementById(id);
  if (dialog) {
    dialog.addEventListener("close", clearTransientSensitiveState);
  }
});

document.addEventListener("input", event => {
  if (event.target.id === "globalSearch") {
    state.directoryFilters.q = event.target.value || "";
    renderDirectory();
  }
});

document.addEventListener("change", event => {
  if (event.target.id === "categoryFilter") {
    state.directoryFilters.category = event.target.value || "";
    renderDirectory();
  }
  if (event.target.id === "bodyFilter") {
    state.directoryFilters.body = event.target.value || "";
    renderDirectory();
  }
  if (event.target.id === "languageToggle") {
    state.lang = event.target.checked ? "ta" : "en";
    localStorage.setItem("gateway_lang", state.lang);
    render();
    const serviceDialog = document.getElementById("serviceDialog");
    if (serviceDialog?.open && state.activeServiceId) openService(state.activeServiceId);
    translateRenderedUi();
    updateAiVoiceButton();
  }
  if (event.target.id === "qrFile") handleQrFile(event.target.files[0]);
});

document.addEventListener("submit", async event => {
  if (!["profileForm", "accountForm", "documentForm", "inlineFeedbackForm", "serviceBrokenLinkForm"].includes(event.target.id)) return;
  event.preventDefault();
  const submitButton = event.submitter || event.target.querySelector('button[type="submit"]');
  if (submitButton?.dataset.busy === "true") return;
  if (submitButton) {
    submitButton.dataset.busy = "true";
    submitButton.disabled = true;
    submitButton.dataset.originalText = submitButton.textContent;
    submitButton.textContent = "Saving...";
  }
  try {
    if (event.target.id === "profileForm") await saveProfile(event.target);
    if (event.target.id === "accountForm") await saveAccount(event.target);
    if (event.target.id === "documentForm") await saveDocument(event.target);
    if (event.target.id === "inlineFeedbackForm") {
      if (!state.data.user) {
        openAuth("login");
        return;
      }
      const payload = Object.fromEntries(new FormData(event.target).entries());
      const result = await api("/api/feedback", {
        method: "POST",
        body: JSON.stringify({
          type: payload.type,
          serviceId: serviceIdForName(payload.serviceName),
          serviceName: payload.serviceName,
          message: `${payload.serviceName ? `Service: ${payload.serviceName}\n` : ""}${payload.message || ""}`
        })
      });
      toast(result.message);
      event.target.reset();
    }
    if (event.target.id === "serviceBrokenLinkForm") {
      if (!state.data.user) {
        openAuth("login");
        return;
      }
      const payload = Object.fromEntries(new FormData(event.target).entries());
      const result = await api("/api/broken-link-reports", {
        method: "POST",
        body: JSON.stringify({
          service_id: state.activeServiceId,
          message: payload.message
        })
      });
      toast(result.message);
      event.target.reset();
      await refreshPrivateData();
      setView("feedback");
    }
  } catch (err) {
    toast(err.message);
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.dataset.busy = "false";
      submitButton.textContent = submitButton.dataset.originalText || submitButton.textContent;
      delete submitButton.dataset.originalText;
    }
  }
});

document.getElementById("loginButton").addEventListener("click", async event => {
  const status = document.getElementById("loginStatus");
  if (status) {
    status.hidden = false;
    status.textContent = t("signingIn");
  }
  await runButtonAction(event.currentTarget, t("signingIn"), async () => {
    await api("/api/login", {
      method: "POST",
      body: JSON.stringify({
        email: document.getElementById("loginEmail").value,
        password: document.getElementById("loginPassword").value
      })
    });
    document.getElementById("authDialog").close();
    resetAuthForms();
    clearPrivateSessionState(false);
    toast("Logged in");
    await refreshPrivateData();
  }).catch(err => {
    if (status) status.textContent = err.message || t("login");
    toast(err.message);
  });
});

document.getElementById("googleLoginButton").addEventListener("click", () => {
  window.location.href = "/api/auth/google?mode=login";
});

document.getElementById("forgotPasswordButton").addEventListener("click", () => {
  document.getElementById("forgotEmail").value = "";
  document.getElementById("forgotDialog").showModal();
});

document.getElementById("sendResetButton").addEventListener("click", async event => {
  await runButtonAction(event.currentTarget, "Sending reset link...", async () => {
    const result = await api("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: document.getElementById("forgotEmail").value })
    });
    document.getElementById("forgotDialog").close();
    toast(result.message || "If an account exists for this email, a password reset link has been sent.");
  }).catch(err => toast(err.message));
});

document.getElementById("registerButton").addEventListener("click", async event => {
  await runButtonAction(event.currentTarget, "Registering...", async () => {
    await api("/api/register", {
      method: "POST",
      body: JSON.stringify({
        name: document.getElementById("regName").value,
        email: document.getElementById("regEmail").value,
        password: document.getElementById("regPassword").value,
        confirm_password: document.getElementById("regConfirmPassword").value
      })
    });
    resetAuthForms();
    setAuthMode("login");
    toast("Registered. You can login now.");
  }).catch(err => toast(err.message));
});

function renderAiServiceCard(service, question = "") {
  if (!service) return "";
  const q = question.toLowerCase();
  const complete = /complete details|full details|all details|everything about/.test(q);
  const wantsApplication = complete || /application link|where can i apply|apply online/.test(q);
  const wantsPayment = complete || /payment link|how can i pay|pay online/.test(q);
  const wantsStatus = complete || /track|tracking|status link|application status/.test(q);
  const wantsDownload = complete || /download/.test(q);
  const wantsWebsite = complete || /official website|official site/.test(q);
  const buttons = [];
  if (wantsApplication && service.application_url) buttons.push(`<button class="primary" data-open-ai-url="${esc(service.application_url)}">${state.lang === "ta" ? "விண்ணப்பத்தைத் திறக்க" : "Open Application"}</button>`);
  if (wantsPayment && service.payment_url) buttons.push(`<button class="secondary" data-open-ai-url="${esc(service.payment_url)}">${state.lang === "ta" ? "கட்டணத்தைத் திறக்க" : "Open Payment"}</button>`);
  if (wantsStatus && service.status_url) buttons.push(`<button class="secondary" data-open-ai-url="${esc(service.status_url)}">${state.lang === "ta" ? "நிலையைப் பார்க்க" : "Track Status"}</button>`);
  if (wantsDownload && service.download_url) buttons.push(`<button class="secondary" data-open-ai-url="${esc(service.download_url)}">${state.lang === "ta" ? "பதிவிறக்க" : "Download"}</button>`);
  if (wantsWebsite && service.official_website) buttons.push(`<button class="secondary" data-open-ai-url="${esc(service.official_website)}">${state.lang === "ta" ? "அதிகாரப்பூர்வ இணையதளத்தைத் திறக்க" : "Open Official Website"}</button>`);
  return `
    <div class="ai-bubble ai-service-card">
      <strong>${esc(service.name || "Relevant service")}</strong>
      ${service.service_label ? `<small class="service-label">${serviceLabelIcon(service.service_label)} ${esc(service.service_label)}</small>` : ""}
      <p>${esc(service.department || "")}</p>
      ${service.updated_at ? `<small>Service information last updated: ${esc(service.updated_at)}</small>` : ""}
      <div class="row-actions">${buttons.join("")}</div>
    </div>
  `;
}

async function askAi(raw = "") {
  const input = document.getElementById("aiText");
  const question = (raw || input.value || "").trim();
  if (!question) return;
  openAi();
  addAiBubble(question, "user");
  input.value = "";
  const log = document.getElementById("aiLog");
  const statusBubble = document.createElement("div");
  statusBubble.className = "ai-bubble ai-status";
  statusBubble.textContent = t("searchingServices");
  log.appendChild(statusBubble);
  log.scrollTop = log.scrollHeight;
  try {
    const result = await api("/api/ai/chat", {
      method: "POST",
      body: JSON.stringify({
        message: question,
        language: state.lang,
        conversation_id: state.aiConversationId || "",
        service_id: state.aiContextServiceId || ""
      })
    });
    state.aiConversationId = result.conversation_id || state.aiConversationId;
    statusBubble.textContent = t("preparingAnswer");
    await new Promise(resolve => window.requestAnimationFrame(resolve));
    statusBubble.remove();
    addAiBubble(result.answer, "ai");
    // Keep the selected service internally for follow-up questions, but show
    // only the answer. The repeated service card is not part of the answer.
    if (result.service) state.aiContextServiceId = result.service.id || "";
  } catch (err) {
    statusBubble.remove();
    addAiBubble(t("aiUnavailable"), "ai");
  }
}

document.getElementById("aiText").addEventListener("keydown", event => {
  if (event.key === "Enter") askAi();
});

document.getElementById("bootstrapRetry").addEventListener("click", () => {
  load().catch(() => {});
});

document.getElementById("submitFeedback").addEventListener("click", async () => {
  try {
    const result = await api("/api/feedback", {
      method: "POST",
      body: JSON.stringify({
        type: state.feedbackType,
        serviceId: state.activeServiceId,
        message: document.getElementById("feedbackMessage").value
      })
    });
    document.getElementById("feedbackDialog").close();
    toast(result.message);
  } catch (err) {
    toast(err.message);
  }
});

document.addEventListener("click", async event => {
  const accountView = event.target.closest("[data-view-account]");
  if (accountView) {
    openPortalAccountById(accountView.dataset.viewAccount, "view");
    return;
  }

  const accountEdit = event.target.closest("[data-edit-account]");
  if (accountEdit) {
    openPortalAccountById(accountEdit.dataset.editAccount, "edit");
    return;
  }

  const documentView = event.target.closest("[data-view-document]");
  if (documentView) {
    openDocumentById(documentView.dataset.viewDocument, "view");
    return;
  }

  const documentEdit = event.target.closest("[data-edit-document]");
  if (documentEdit) {
    openDocumentById(documentEdit.dataset.editDocument, "edit");
    return;
  }

  if (event.target.id === "portalSaveButton") {
    await savePortalAccountDialog();
    return;
  }
  if (event.target.id === "documentSaveButton") {
    await saveDocumentDialog();
    return;
  }
  if (event.target.id === "portalOpenButton") {
    const url = document.getElementById("portalUrlInput")?.value || "";
    if (url) window.open(url, "_blank", "noopener");
    return;
  }
  if (event.target.id === "documentOpenButton") {
    const doc = state.selectedDocument;
    if (doc?.id) window.open(`/api/document-file/${encodeURIComponent(doc.id)}`, "_blank", "noopener");
    return;
  }
  if (event.target.id === "documentDownloadButton") {
    const doc = state.selectedDocument;
    if (doc?.id) window.open(`/api/document-file/${encodeURIComponent(doc.id)}?download=1`, "_blank", "noopener");
    return;
  }
  if (event.target.id === "voiceSearchButton") {
    openVoiceSearchDialog();
    return;
  }
  if (event.target.id === "voiceMicToggle") {
    if (state.voiceRecognition) {
      stopVoiceSearch();
    } else {
      startVoiceRecognition();
    }
    return;
  }
  if (event.target.id === "voiceSearchStop" || event.target.id === "closeVoiceSearchDialog") {
    stopVoiceSearch();
    const dialog = document.getElementById("voiceSearchDialog");
    if (dialog?.open) dialog.close();
    return;
  }
});

load().catch(() => {});
