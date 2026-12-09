# MediCare — Project Context & Live Progress Tracker

> **Purpose:** Single source of truth for **MediCare — Smart Hospital & Pharmacy Management System** architecture, design system, role permissions, API contracts, verification status, and remaining manual submission tasks.

---

## 1. Project Snapshot
- **Project Name:** MediCare — Smart Hospital & Pharmacy Management System
- **Evaluation Spec:** `C:\Users\Acer\Downloads\MediCare_Skill_Evaluation_Task (2).pdf`
- **Public GitHub Repo:** https://github.com/NishthaNagar3/medicare-nishtha (`PUBLIC`)
- **Workspace Root:** `c:\Users\Acer\OneDrive\Desktop\Internship_Assessment\CancardAssessment`
- **Tech Stack:**
  - **Frontend:** React 18, Vite 7, Tailwind CSS 3 (`darkMode: 'class'`), React Router 6, Axios, `react-hook-form`, Custom Interactive SVG Analytics (`http://localhost:5173`)
  - **Backend:** Node.js v20+, Express 4, JWT (`jsonwebtoken`), `bcrypt`, `pg` (raw parameterized SQL, no ORM), `cors` (`http://localhost:5000`)
  - **Database:** PostgreSQL 15+ (verified on local PostgreSQL 19 on `localhost:5432`, DB: `medicare`)
- **Demo Logins (verified in `medicare/database/seed.js` & `smoke.js`):**
  - **Patient:** `priya@medicare.in` / `patient123`
  - **Doctor:** `dr.rao@medicare.in` / `doctor123`
  - **Pharmacist:** `pharma@medicare.in` / `pharma123`
  - **Admin:** `admin@medicare.in` / `admin123`

---

## 2. Design System Tokens & Glassmorphic UI
- **Light Mode:** Canvas `#EAF4F2`, Primary Teal `#0F766E` (hover `#0D5D56`), Frosted cards `.glass-card` (`rgba(255,255,255,0.78)`, `blur(20px) saturate(145%)`, border `rgba(15,118,110,0.18)`), Crisp white modals `.glass-modal` (`#FFFFFF`, `#0F172A` text, `0 28px 64px -12px rgba(6,52,49,0.26)`).
- **Dark Mode:** Canvas `#061016`, Primary Teal `#14B8A6` (hover `#0D9488`), Deep translucent cards (`rgba(12,27,36,0.64)`, border `rgba(45,212,191,0.18)`), Dark frosted modals (`rgba(12,30,40,0.96)`).
- **Sidebar & Ambient Layer:** Deep gradient `#063431 -> #094B45 -> #0F766E`, collapsible `264px -> 80px` with centered `40x40` `+` expand button when collapsed, opaque active tab gradient vs translucent (`0.56 -> 0.88` hover) inactive tabs. Fixed `AmbientBackground` with blurred radial glows, 48px clinical `+` SVG grid (`plusGridDrift`), mouse parallax (`translate3d`), and `prefers-reduced-motion` support.
- **Hover Interactions:** `.hover-lift-card` (`translateY(-4px)` + teal-tinted shadow).

---

## 3. Folder & File Structure
```text
CancardAssessment/
├── MEDICARE_CONTEXT.md              # Project context & progress tracker
├── PROGRESS.md                      # Milestone checklist
├── README.md                        # Setup, demo logins, edge cases, limitations
├── .gitignore                       # Ignores node_modules/, .env, dist/
└── medicare/
    ├── database/
    │   ├── schema.sql               # 12 tables, ENUMs, constraints, partial unique index
    │   ├── seed.js                  # Node + bcrypt seeder (Sunday-safe dates)
    │   ├── seed.sql                 # Plain SQL data inserts (UTF-8)
    │   └── medicare_dump.sql        # Full schema + data UTF-8 dump (no BOM, no \restrict)
    ├── backend/
    │   ├── .env.example             # PORT, DATABASE_URL, JWT_SECRET, CORS_ORIGIN
    │   ├── package.json
    │   └── src/
    │       ├── app.js, server.js, db.js
    │       ├── middleware/auth.js   # JWT verify + role authorization + active check
    │       ├── utils/{errors.js, slots.js}
    │       └── routes/{auth.js, doctors.js, appointments.js, prescriptions.js, pharmacy.js, labs.js, admin.js, dashboards.js, ai.js}
    ├── frontend/
    │   ├── .env.example             # VITE_API_URL
    │   └── src/
    │       ├── App.jsx, main.jsx, index.css
    │       ├── api/client.js
    │       ├── context/{AuthContext.jsx, ThemeContext.jsx}
    │       ├── components/{AmbientBackground.jsx, Layout.jsx, MediBot.jsx, UI.jsx}
    │       └── pages/
    │           ├── {Login.jsx, Register.jsx, NotFound.jsx}
    │           ├── patient/{PatientDashboard, FindDoctors, DoctorProfile, BookAppointment, MyAppointments, MyPrescriptions, Pharmacy, LabTests, Profile}.jsx
    │           ├── doctor/{DoctorDashboard, DoctorQueue, DoctorAppointments, DoctorPrescriptions, DoctorLabs}.jsx
    │           ├── pharmacist/{PharmacistDashboard, PharmacistMedicines, PharmacistOrders, PharmacistLabs}.jsx
    │           └── admin/{AdminDashboard, AdminDoctors, AdminPatients, AdminRecords, AdminPrescriptions}.jsx
    └── docs/
        ├── api.md                   # Mermaid ER diagram + endpoint reference
        └── smoke.js                 # Automated Node API & AI smoke tests
```

---

## 4. Role Permissions, Portals & API Contracts
- **Strict Role Isolation:** No role-switching controls exist inside any authenticated portal, header, sidebar, or MediBot; switching roles requires `Sign Out` and logging in on `/login`. Backend enforces JWT (`401`) and role authorization (`403`) plus user `is_active` checks on every protected route.
- **Patient Portal (7 Tabs):** `Dashboard` (4 clickable KPIs, Next Appointment View/Reschedule/Cancel, Quick Actions, Recent Visits), `My Appointments`, `Find Doctors` (symptom search, specialty chips, filters, Doctor Profile modal, Book Consultation modal), `Prescriptions` (pills, dosage table, verified e-Rx indicator, Print PDF modal, Pharmacy quick-order sidebar), `Lab Tests` (booking + JWT Blob PDF report preview), `Pharmacy` (catalog + slide-over Atomic Cart Drawer via `POST /api/orders` `SELECT ... FOR UPDATE`), `Profile` (clinical Allergy alert + password update).
- **Doctor Portal (6 Tabs):** `Dashboard`, `Today's Queue` (slot order, allergy highlights, Complete/No-show, Write Rx modal with allergy warning banner + formulary chips + optional lab requisition, Order Lab modal), `My Appointments`, `Prescriptions` (Print PDF modal), `Lab Orders` (View PDF modal), `Profile` (specialization, fee, shift start/end, slot duration, weekly off, bio).
- **Pharmacist Portal (5 Tabs):** `Dashboard`, `Medicines` (inline add, status filters, CSV export, Edit modal with `+10`/`+50` quick restock, soft delete), `Orders` (status filters, Mark Delivered, atomic Cancel stock restore), `Lab Bookings` (status filters, `BOOKED -> SAMPLE_COLLECTED -> REPORT_READY`), `Profile`.
- **Admin Portal (8 Tabs):** `Overview` (4 clickable KPIs, animated cubic-bezier SVG 7-day line chart with hover guides/tooltips, interactive SVG department donut chart with outward slice lift & center readout, Latest Appointments, Low Stock, Recent Registrations, CSV export), `Doctors & Staff` (`+ Add Doctor` & `+ Add Pharmacist` modals, side-by-side directories, Edit & Activate/Deactivate), `Patients` (ID, contact, demographics, blood group, allergy badge, `total_visits`, Edit & Toggle Active), `Appointments & Orders`, `Prescriptions` (audit + Print PDF), `Medicines`, `Lab Tests`, `Settings`.
- **MediBot AI (`MediBot.jsx` + `POST /api/ai/chat`):** Persistent `58x58` floating launcher (`bottom: 22px; right: 22px; z-index: 90`) with custom SVG cute blinking robot face; `360x380` chat window with role-scoped subtitles (`Login Helper`, `Patient Health Guide`, `Doctor Clinical Copilot`, `Dispensary Copilot`, `Hospital Operations Copilot`), real-action quick chips, clinical safety guardrails, and transparent deterministic DB-backed fallback (`provider: "deterministic-copilot"`).

---

## 5. Verification Status & Remaining Manual Steps

### Completed & Verified (Automated)
- [x] **Milestone 1:** Adaptive Light/Dark glassmorphic tokens, `AmbientBackground`, frosted split-screen `Login.jsx` & `Register.jsx` (`bf0c816`).
- [x] **Milestone 2:** Role-isolated `Layout.jsx`, collapsible `264px -> 80px` sidebar, Notifications Bell popover, slide-over Patient Cart Drawer (`cbe56f5`).
- [x] **Milestone 3:** Patient portal (`a51e344`), Doctor/Pharmacist/Admin portals + modals + animated SVG line & donut charts (`0f80b1c`).
- [x] **Milestone 4:** `MediBot.jsx` + `POST /api/ai/chat` integrated; `npm run build` (`vite build`) passed (`124` modules, 0 errors); `node medicare/docs/smoke.js` passed all 8 checks against PostgreSQL (401, 4-role logins, 403 isolation, review guard, calendar, 409 double-book, 400 qty>stock, stock decrement, order delivery, admin stats/7d/patients `total_visits`/CSV, MediBot role & clinical safety checks).
- [x] **UI Blueprint & Dark Mode Alignment:** Polished dark-mode glass blending (deep teal-obsidian inputs/surfaces/modals on `#061016` canvas), `#toast` top-20 right-6 z-95 clinical teal pill with blinking emerald dot & exact action messages, 3-orb + 48px `32s` drifting `#ambient-bg`, MediBot custom SVG robot (ear pods, blinking visor eyes, cheeks) + role-scoped executable UI actions across all 5 views, and Admin chart hover/tooltip enhancements.
- [x] **DB Dump & Restore:** Clean UTF-8 `medicare_dump.sql` + `seed.sql` verified via `psql -v ON_ERROR_STOP=1`.

### Known Limitations & Remaining User Steps
- **AI Provider Mode:** `POST /api/ai/chat` currently runs in transparent deterministic DB-backed copilot mode (no external LLM API key configured in `.env`).
- **Live Browser & Submission Deliverables (User Action):**
  1. Restart your backend terminal (`cd medicare/backend; npm start`) and frontend (`cd medicare/frontend; npm run dev`) so the latest `/api/ai/chat` and updated UI are live.
  2. Do a visual walkthrough in Light & Dark modes across all 4 roles and add screenshots to `README.md`.
  3. Record the 3–6 minute voice-over demo video and send the final submission email.

### Latest Sync — UI Blueprint & Dark Mode Blending (`style(ui)`)
- Normalized dark-mode input/select/textarea, disabled slot/button, and sub-card surfaces across 20 frontend JSX files (`dark:bg-[#08161E]`, `dark:bg-[#0D232E]/80`, `dark:border-teal-400/20`) so Light (`#EAF4F2`) and Dark (`#061016`) glassmorphism blend cohesively without flat slate-grey overrides.
- Verified production Vite build (`124 modules`), end-to-end `smoke.js` suite (all 8 checks passed including MediBot `/api/ai/chat` clinical safety and role isolation), and clean database reseed (`npm run seed`).

### Final Fix — Dark Mode Canvas, Login Pattern Contrast & Heroicons Sidebars
- Fixed root `html`/`body`/`#root` light background override in `medicare/frontend/index.html` (`bg-[#EAF4F2] dark:bg-[#061016]`) + inline pre-hydration `.dark` script and synchronized `ThemeContext.jsx`.
- Updated `AmbientBackground.jsx` and `index.css` (`html.dark .clinical-plus-layer`) so `#061016` obsidian dark mode displays crisp `48px × 48px` clinical `+` crosshairs (`rgba(45, 212, 191, 0.24)`) with soft ambient radial glows without washing out the screen.
- Updated `Login.jsx` to a full-height 46%/54% split layout with centered translucent `.glass-login-panel` over the live drifting `+` background, clean Heroicons SVGs (brand `+`, theme Sun/Moon, chevron, HIPAA shield), and `Use →` demo autofill rows.
- Replaced all emoji icons in `Layout.jsx` across Patient (7 tabs), Doctor (6 tabs), Pharmacist (5 tabs), Admin (8 tabs), collapsed expand `+`, Sign Out, and Top Utility Bar (Theme, Cart, Bell) with Heroicons outline SVGs.
