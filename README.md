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
  Light Theme:
  <img width="1907" height="863" alt="image" src="https://github.com/user-attachments/assets/1a0788f8-91ed-4d6f-aacb-70da8cc0a857" />
  <img width="1901" height="868" alt="image" src="https://github.com/user-attachments/assets/f8535576-2007-4fd0-af28-d0ae07b712c2" />
  Dark Theme:
  <img width="1895" height="866" alt="image" src="https://github.com/user-attachments/assets/95f8ec84-ee79-47b6-a648-678ac4cffc61" />
  
- **Patient Portal**
  <img width="1897" height="863" alt="image" src="https://github.com/user-attachments/assets/750af03c-eba3-4627-af52-eeb7c1c7f7be" />
  <img width="1900" height="867" alt="image" src="https://github.com/user-attachments/assets/eca50883-317e-4aed-91e2-dcef58f92dee" />
  <img width="1902" height="867" alt="image" src="https://github.com/user-attachments/assets/4b749e66-4532-45c2-946e-bc7d66bf5399" />
  <img width="1897" height="865" alt="image" src="https://github.com/user-attachments/assets/227d3705-bf12-41d1-94f0-2e81e9c976d5" />
  <img width="1892" height="867" alt="image" src="https://github.com/user-attachments/assets/ecf7f7b2-7a65-419f-862f-9e6f5ced6fa6" />
  <img width="1901" height="873" alt="image" src="https://github.com/user-attachments/assets/b58ab322-d9c9-497a-9859-c842ba9992b9" />
  <img width="1895" height="862" alt="image" src="https://github.com/user-attachments/assets/b45482d8-1be1-4a7a-94b6-9545575d24aa" />

- **Doctor Portal**
  <img width="1917" height="870" alt="image" src="https://github.com/user-attachments/assets/3d08f131-3986-4c04-b54c-980ff3509045" />
  <img width="1917" height="870" alt="image" src="https://github.com/user-attachments/assets/d63ca56f-2f3d-4c36-b4fa-9cfaa09b2d25" />
  <img width="1892" height="866" alt="image" src="https://github.com/user-attachments/assets/08b04f55-6020-4242-a0ae-7884afa5b048" />
  <img width="1900" height="870" alt="image" src="https://github.com/user-attachments/assets/572df070-b62f-499b-8783-9ed8d9af60af" />
  <img width="1901" height="863" alt="image" src="https://github.com/user-attachments/assets/202099a2-5d2e-4d69-888c-24b05b839ce0" />
  <img width="1912" height="867" alt="image" src="https://github.com/user-attachments/assets/8a917231-69f7-492a-9109-644df9565ae8" />
  <img width="1897" height="875" alt="image" src="https://github.com/user-attachments/assets/28d01db7-54ca-4f81-b1e6-ae7bfc51b30c" />

- **Pharmacist Portal**
  <img width="1917" height="872" alt="image" src="https://github.com/user-attachments/assets/6dbb9642-5042-4a6e-aa68-3aa68f83a733" />
  <img width="1896" height="872" alt="image" src="https://github.com/user-attachments/assets/565082a5-27ed-4471-9a14-16c73e149ef2" />
  <img width="1897" height="871" alt="image" src="https://github.com/user-attachments/assets/fbbf0c3f-0bc8-4df9-8688-512865608155" />
  <img width="1901" height="867" alt="image" src="https://github.com/user-attachments/assets/43cc00a6-b99f-4d5b-9c29-f809a751c483" />
  <img width="1917" height="867" alt="image" src="https://github.com/user-attachments/assets/58fce7dd-6ecf-4798-abde-25779b81c110" />

- **Admin Portal**
  <img width="1901" height="861" alt="image" src="https://github.com/user-attachments/assets/6e100221-9cb1-48d8-a605-45b69acc66b8" />
  <img width="1897" height="866" alt="image" src="https://github.com/user-attachments/assets/b206059e-7d15-427c-9405-996bfe3a35e8" />
  <img width="1917" height="865" alt="image" src="https://github.com/user-attachments/assets/ec1cd901-7327-4145-b27a-d6df990154d8" />
  <img width="1895" height="867" alt="image" src="https://github.com/user-attachments/assets/508e1d02-5f20-40d9-82ff-2ef435784e6b" />
  <img width="1902" height="867" alt="image" src="https://github.com/user-attachments/assets/2f78ba75-d6ba-46a6-bcdd-6a55a18e1b46" />
  <img width="1901" height="872" alt="image" src="https://github.com/user-attachments/assets/559bb702-e4db-41ee-a5a7-154697b10e60" />
  <img width="1905" height="866" alt="image" src="https://github.com/user-attachments/assets/7b44907c-5df2-4f1f-9ab9-6a666e9f72c6" />
  <img width="1917" height="875" alt="image" src="https://github.com/user-attachments/assets/dcc53453-c0a9-4275-b4ca-ef7795d78bcf" />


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
