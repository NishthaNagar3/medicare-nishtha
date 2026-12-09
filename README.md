# 🏥 MediCare — Smart Hospital & Pharmacy Management System

A role-based, full-stack Hospital & Pharmacy Management System web application where patients book doctors, doctors run their daily queue and write prescriptions, pharmacists manage medicine stock and orders, and admins monitor the whole hospital on a live dashboard.

All data comes from a real PostgreSQL database through authenticated REST APIs. Nothing is hard-coded in the frontend.

## Table of Contents
* [1. Problem Statement](#-problem-statement)
* [2. Tech Stack & Versions](#tech-stack--versions)
* [3. Screenshots](#screenshots)
* [4. 10-Minute Setup](#10-minute-setup)
  * [Database Restore (or Fresh Seed)](#1-database-restore-or-fresh-seed)
  * [Backend (`http://localhost:5000`)](#2-backend-httplocalhost5000)
  * [Frontend (`http://localhost:5173`)](#3-frontend-httplocalhost5173)
* [5. Demo Logins](#demo-logins)
* [6. Folder Structure](#folder-structure)
* [7. Key Features](#key-features)
* [8. Edge Cases Handled](#edge-cases-handled)
* [9. Limitations](#limitations)


## 📌 Problem Statement
Many hospitals and clinics still run on paper, phone calls, and WhatsApp:

| Problem | Who feels it |
| --- | --- |
| No single place to find a doctor, check availability and book | Patient |
| Double-booking and confusion at the clinic | Doctor, Receptionist |
| Prescriptions on paper get lost; medicines turn out to be unavailable | Patient, Pharmacist |
| Pharmacy runs out of stock without warning | Pharmacist |
| No live view of patients, appointments and revenue | Admin / Management |
| Lab test status is hard to track | Patient |

## Tech Stack & Versions
- **Frontend**: React 18, Vite 7, Tailwind CSS 3, React Router 6, Axios, Recharts, react-hook-form
- **Backend**: Node.js v20+, Express 4, JWT (`jsonwebtoken`), `bcrypt`, `pg` (raw SQL), `cors`
- **Database**: PostgreSQL 15+ (dumped & verified with PostgreSQL 19; compatible restore SQL)

## Screenshots
- **Login Page**
  
- **Patient Portal**

- **Doctor Portal**

- **Pharmacist Portal**

- **Admin Portal**

- **MediBot Assisstant**

## 10-Minute Setup
### 1. Database Restore (or Fresh Seed)
Option A — Restore from dump:
```powershell
psql -U postgres -c "CREATE DATABASE medicare;"
psql -U postgres -d medicare -f medicare/database/medicare_dump.sql
```
*(With Docker `postgres:15`: `docker exec -i medicare-pg psql -U postgres -d medicare < medicare/database/medicare_dump.sql`)*

Option B — Fresh schema + Node bcrypt seed:
```powershell
cd medicare/backend
npm run seed
```

### 2. Backend (`http://localhost:5000`)
```powershell
cd medicare/backend
copy .env.example .env
npm install
npm start
```
Environment variables (`medicare/backend/.env`):
- `PORT=5000`
- `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/medicare`
- `JWT_SECRET=<your-secret>`
- `CORS_ORIGIN=http://localhost:5173`

### 3. Frontend (`http://localhost:5173`)
```powershell
cd medicare/frontend
copy .env.example .env
npm install
npm run dev
```

## Demo Logins
| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@medicare.in` | `admin123` |
| Doctor | `dr.rao@medicare.in` | `doctor123` |
| Patient | `priya@medicare.in` | `patient123` |
| Pharmacist | `pharma@medicare.in` | `pharma123` |

## Folder Structure
```text
medicare/
  backend/      # Express API, JWT auth, raw SQL routes
  frontend/     # React + Vite + Tailwind SPA
  database/     # schema.sql, seed.sql, seed.js, medicare_dump.sql
  docs/         # api.md (ER + endpoints), smoke.js
README.md
```

## Key Features
- **Patient Portal**: Symptom-aware doctor search & filters, slot booking with double-booking prevention, appointment reschedule/cancel, digital prescriptions (print PDF + one-click order), pharmacy cart & atomic checkout, diagnostic lab tests & downloadable reports, profile & allergy alerts, and doctor reviews.
- **Doctor Portal**: Today's patient queue with allergy flags, mark Complete/No-show, write multi-item digital prescriptions with formulary search, order lab tests, and view patient diagnostic reports.
- **Pharmacist Portal**: Medicines inventory CRUD with In Stock / Low Stock / Out Of Stock / Expired alerts & CSV export, order fulfilment & stock-restoring cancellation, and lab booking status progression (Booked → Sample Collected → Report Ready).
- **Admin Portal**: Live hospital KPIs, interactive 7-day appointment chart & department distribution donut chart, side-by-side doctor & pharmacist onboarding/activation, hospital-wide appointments/orders/prescriptions oversight, and CSV report export.
- **MediBot AI Assistant (Role-Scoped Chatbot)**: Persistent floating chatbot available across Login and all four portals (Patient, Doctor, Pharmacist, Admin) with role-specific quick chips, guided workflow navigation, allergy/stock alert lookup, and issue resolution while preserving strict role isolation.
- **Adaptive Clinical UI & Micro-Interactions**: Light/Dark glassmorphism theme toggle, collapsible zero-clipping sidebar (264px → 80px), expandable real-time notifications popover, and floating status toasts.


## Edge Cases Handled
- **Simultaneous Booking**: Enforced via PostgreSQL partial unique index `(doctor_id, appointment_date, slot_time) WHERE status <> 'CANCELLED'` plus `23505` error handling returning `409 Slot already booked`, and overlap check per patient.
- **Deactivated Doctor After Booking**: Existing appointments remain visible in history, while new bookings/reschedules against deactivated/unavailable doctors are rejected (`400`) and deactivated doctors are excluded from search.
- **Soft-Deleted Medicine**: Setting `is_active = FALSE` hides the medicine from new catalog searches and rejects new orders while preserving historical `prescription_items` and `order_items` foreign keys.
- **Account Deletion vs History**: Accounts use `is_active` deactivation rather than hard deletion, preserving medical prescriptions, appointments, and billing audit history.

## Limitations
- Lab reports generate a minimal valid PDF dynamically rather than storing files in external object storage.
- Forgot-password is a UI stub without SMTP email delivery.
