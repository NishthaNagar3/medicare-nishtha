# MediCare — Project Context & Live Progress Tracker

> **Purpose:** Persistent handoff and progress file for **MediCare — Smart Hospital & Pharmacy Management System**. Updated after every completed milestone so work can resume seamlessly.

---

## 1. Project Snapshot
- **Project Name:** MediCare — Smart Hospital & Pharmacy Management System
- **Evaluation Spec:** `C:\Users\Acer\Downloads\MediCare_Skill_Evaluation_Task (2).pdf`
- **Public GitHub Repo:** https://github.com/NishthaNagar3/medicare-nishtha (`PUBLIC`)
- **Workspace Root:** `c:\Users\Acer\OneDrive\Desktop\Internship_Assessment\CancardAssessment`
- **Tech Stack:**
  - **Frontend:** React 18, Vite 7, Tailwind CSS 3, React Router 6, Axios, Recharts, `react-hook-form` (`http://localhost:5173`)
  - **Backend:** Node.js v20+, Express 4, JWT (`jsonwebtoken`), `bcrypt`, `pg` (raw SQL, no ORM), `cors` (`http://localhost:5000`)
  - **Database:** PostgreSQL 15+ (verified on local PostgreSQL 19 on `localhost:5432`, DB: `medicare`)
- **Demo Logins:**
  - Admin: `admin@medicare.in` / `admin123`
  - Doctor: `dr.rao@medicare.in` / `doctor123`
  - Patient: `priya@medicare.in` / `patient123`
  - Pharmacist: `pharma@medicare.in` / `pharma123`

---

## 2. Folder & File Structure
```text
CancardAssessment/
├── MEDICARE_CONTEXT.md              # This context & progress file
├── PROGRESS.md                      # Short status checklist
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
    │       └── routes/{auth.js, doctors.js, appointments.js, prescriptions.js, pharmacy.js, labs.js, admin.js, dashboards.js}
    ├── frontend/
    │   ├── .env.example             # VITE_API_URL
    │   └── src/
    │       ├── App.jsx, main.jsx, index.css
    │       ├── api/client.js
    │       ├── context/AuthContext.jsx
    │       ├── components/{Layout.jsx, UI.jsx}
    │       └── pages/
    │           ├── {Login.jsx, Register.jsx, NotFound.jsx}
    │           ├── patient/{PatientDashboard, FindDoctors, DoctorProfile, BookAppointment, MyAppointments, MyPrescriptions, Pharmacy, LabTests, Profile}.jsx
    │           ├── doctor/{DoctorDashboard, DoctorQueue, DoctorAppointments, DoctorPrescriptions, DoctorLabs}.jsx
    │           ├── pharmacist/{PharmacistDashboard, PharmacistMedicines, PharmacistOrders, PharmacistLabs}.jsx
    │           └── admin/{AdminDashboard, AdminDoctors, AdminPatients, AdminRecords, AdminPrescriptions}.jsx
    └── docs/
        ├── api.md                   # Mermaid ER diagram + endpoint reference
        └── smoke.js                 # Automated Node API smoke tests
```

---

## 3. What Is Completed
- **Database Schema, Seeding & Dump:**
  - 12-table PostgreSQL schema (`schema.sql`) with partial unique index `(doctor_id, appointment_date, slot_time) WHERE status <> 'CANCELLED'`.
  - Sunday-safe relative-date seeder (`seed.js`) + SQL inserts (`seed.sql`) + clean UTF-8 without BOM `medicare_dump.sql` (verified restore into `medicare_test` with `ON_ERROR_STOP=1` -> 13 users restored).
- **Backend REST APIs & Business Rules (All Verified):**
  - Auth & Profile (`/auth/register`, `/auth/login`, `/me`, `/me/password`), including Doctor editing `timings`, `consultation_fee`, `specialization`, `weekly_off`, `bio`.
  - Doctors (`/doctors/specializations`, `/doctors` symptom-aware search/filters/sort/pagination/next_slot, `/doctors/:id`, `/doctors/:id/calendar`, `/doctors/:id/slots`, `/doctors/:id/reviews` restricted to patients with `COMPLETED` appointments).
  - Appointments (`POST`, `GET` scoped, `cancel`, `reschedule`, `status`, `/doctor/queue`) with `409` double-book & patient overlap checks.
  - Prescriptions (`POST` blocking `CANCELLED`/`NO_SHOW`, `GET` allowing `PATIENT`/`DOCTOR`/`PHARMACIST`/`ADMIN`, `/print` HTML).
  - Pharmacy (`/medicines` CRUD + soft delete + flags, transactional `POST /orders` with `SELECT ... FOR UPDATE`, `/orders/:id/status`).
  - Labs (`/lab-tests`, `/lab-bookings`, `/lab-bookings/:id/status`, `/lab-bookings/:id/report` protected by JWT + ownership check).
  - Admin (`/admin/stats` with KPI sublabels, `/admin/appointments-7d`, `/admin/patients-by-department`, doctor/patient/pharmacist CRUD, `/admin/users/:id/toggle-active`, `/admin/export/appointments.csv`).
- **Frontend SPA (Restyled & Complete):**
  - Shared `UI.jsx` (`Avatar`, `Button`, `Card`, `KpiCard`, `StatusPill`, `DataTable`, `EmptyState`, `Skeleton`, `ErrorBanner`, `ToastProvider`) and `Layout.jsx` (`Sidebar` + mobile drawer + notification dropdown).
  - Split-screen `Login.jsx` (4 role cards + Role dropdown + Demo box), `Register.jsx`, `NotFound.jsx`.
  - Patient Portal: `PatientDashboard` (Namaste header, 4 KPIs, Next Appointment actions, 2x2 Quick Actions, clickable Recent Visits table), `FindDoctors` (API chips, 3-col cards, Filters panel), `DoctorProfile`, `BookAppointment` (full month calendar with pale-yellow fully-booked days + navy summary bar), `MyAppointments`, `MyPrescriptions` (two-column Rx + Pharmacy side panel + PDF print), `Pharmacy`, `LabTests` (JWT Blob PDF download), `Profile`.
  - Doctor Portal: `DoctorDashboard`, `DoctorQueue` (Complete/No-show, Write Rx + Order Lab inside Rx modal), `DoctorAppointments`, `DoctorPrescriptions`, `DoctorLabs`, `Profile`.
  - Pharmacist Portal: `PharmacistDashboard`, `PharmacistMedicines`, `PharmacistOrders`, `PharmacistLabs`, `Profile`.
  - Admin Portal: `AdminDashboard` (tallest bar amber `#F59E0B`, donut center total + %, KPI green sublabels, CSV export), `AdminDoctors` (Add/Edit Doctor + Add/List Pharmacist + Toggle Active), `AdminPatients` (Edit Patient + Toggle Active), `AdminRecords` (Appointments + Orders + Admin actions), `AdminPrescriptions`, `Medicines`, `Labs`, `Settings`.
- **Verification Completed:**
  - `npm run build` (`vite build`) passed cleanly (0 errors).
  - `node medicare/docs/smoke.js` passed all checks (401 auth + lab report, 4-role logins, 403 isolation + review guard, 200 pharmacist Rx, specializations + calendar, 409 double-book, 400 qty>stock, stock decrement, order delivery, doctor queue, admin stats, CSV export).

---

## 4. Remaining Manual Submission Steps (User Action)
1. **Live Browser Walkthrough & Screenshots:** Start backend (`cd medicare/backend; npm start`) + frontend (`cd medicare/frontend; npm run dev`), walk through all 4 roles in Chrome/Edge, capture screenshots, and add them to `README.md`.
2. **Record Working Video (3–6 min with voice-over):** Record (1) backend + frontend running, (2) Patient login -> search doctor -> book slot -> confirmation, (3) Doctor queue -> Complete -> write Rx, (4) Patient orders medicines -> stock decreases, (5) Admin dashboard updates, (6) Edge case (double-booking / out-of-stock). Upload unlisted with anyone-with-link access and verify in incognito.
3. **Send Submission Email:** Share (1) public GitHub repo link (`https://github.com/NishthaNagar3/medicare-nishtha`), (2) `medicare/database/medicare_dump.sql`, (3) working video link, (4) all 4 demo logins, and (5) tech stack choices.

---

## 5. Session Log
- **2026-12-08 (Audit):** Audited codebase against `MediCare_Skill_Evaluation_Task (2).pdf`; logged DB dump UTF-16LE issue, backend rule gaps, and UI gaps.
- **2026-12-08 (Completed Implementation):** Patched all backend rule gaps (`labs`, `doctors`, `prescriptions`, `auth`, `admin`, `seed.js`), restyled and completed all 4 portals per design spec, rebuilt frontend (`vite build`), re-ran expanded `smoke.js` (all passed), exported clean UTF-8 `medicare_dump.sql` + `seed.sql` using PostgreSQL 19, and verified `psql` restore (`13` users restored cleanly).
- **2026-12-09 (Milestone 1 — Glassmorphic Design System & Split-Screen Login):** Added Light (`#EAF4F2`) & Dark (`#061016`) theme tokens + `ThemeContext`, `.glass-card`/`.glass-modal`/`.hover-lift-card` utilities, animated 48px clinical `+` SVG ambient background (`AmbientBackground.jsx`) with mouse parallax & reduced-motion support, and split-screen frosted `Login.jsx` (46%/54% panels, 4 role cards + segmented tabs, Sign In/Register toggle, show/hide password, demo autofill).
- **2026-12-09 (Milestone 2 — Collapsible Role-Isolated Shell, Cart Drawer & Notifications):** Upgraded `UI.jsx` (`Modal` `.glass-modal`, `.hover-lift-card`, dark-mode typography/badges) and `Layout.jsx` (264px->80px collapsible sidebar with centered 40x40 `+` expand trigger, opaque active tab gradient vs 0.56->0.88 translucent inactive tabs, zero cross-role switching, top utility bar with theme toggle, Patient slide-over Atomic Cart Drawer, and expandable Notifications Bell Popover with deep-links & Mark all read).
- **2026-12-09 (Milestone 3 — Role Portals, Modal Editors & Animated SVG Analytics):** Upgraded all 4 portals (Patient: clickable KPIs, Doctor Profile & Booking modals, Print PDF preview, Lab PDF preview, Allergy alert; Doctor: Allergy clinical warning in Queue & Write Rx modal, optional Lab requisition, Print/PDF modals; Pharmacist: status filters, CSV export, Edit Medicine modal with +10/+50 quick restock, atomic Order cancel & Lab progression; Admin: clickable KPIs, animated SVG 7-day cubic-bezier line chart with hover guides & clinical tooltips, interactive SVG department donut chart with outward slice lift & center readout, + Add Doctor/+ Add Pharmacist modals, side-by-side directories, Patient directory with total visits & allergy badge).
- **Remaining Milestones:** Milestone 4 (Cute Floating MediBot AI Assistant & Final Verification / Context Sync).
