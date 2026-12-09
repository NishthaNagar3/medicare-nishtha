# MediCare API & Data Model

## Entity Relationship Diagram

```mermaid
erDiagram
  users ||--o| doctors : has
  users ||--o| patients : has
  patients ||--o{ appointments : books
  doctors ||--o{ appointments : receives
  appointments ||--o| prescriptions : generates
  prescriptions ||--|{ prescription_items : contains
  medicines ||--o{ prescription_items : prescribed_in
  patients ||--o{ orders : places
  prescriptions ||--o{ orders : fulfills
  orders ||--|{ order_items : contains
  medicines ||--o{ order_items : ordered_in
  patients ||--o{ lab_bookings : schedules
  lab_tests ||--o{ lab_bookings : booked_for
  doctors ||--o{ lab_bookings : orders
  doctors ||--o{ reviews : receives
  patients ||--o{ reviews : writes
```

## Endpoints

### Auth & Profile
- `POST /api/auth/register` — Register patient account (`name`, `email`, `password>=6`, `phone` 10 digits)
- `POST /api/auth/login` — Authenticate and receive JWT (`{ token, user }`)
- `GET /api/me` — Current user & role profile
- `PUT /api/me` — Update profile fields
- `PUT /api/me/password` — Change password

### Doctors
- `GET /api/doctors/specializations` — Distinct active specializations
- `GET /api/doctors` — Paginated search (name/specialization/symptom map), filters (`specialization`, `minFee`, `maxFee`, `minRating`, `minExperience`, `availability`), sort (`rating|fees|experience`), `next_slot`
- `GET /api/doctors/:id` — Doctor profile + patient reviews
- `GET /api/doctors/:id/calendar?month=YYYY-MM` — Month availability & fully-booked day flags
- `GET /api/doctors/:id/slots?date=YYYY-MM-DD` — Available/booked/past slots for date
- `POST /api/doctors/:id/reviews` — Patient submits rating (1–5) + comment (requires completed visit)

### Appointments
- `POST /api/appointments` — Book appointment (409 on double-book or patient overlap; 400 on past/off-day/outside timings/deactivated doctor)
- `GET /api/appointments` — Scoped by JWT role, paginated 10/page, search & status filter
- `PUT /api/appointments/:id/cancel` — Cancel non-completed appointment
- `PUT /api/appointments/:id/reschedule` — Reschedule non-completed appointment
- `PUT /api/appointments/:id/status` — Doctor/Admin marks `COMPLETED` or `NO_SHOW`
- `GET /api/doctor/queue` — Doctor's today queue ordered by `slot_time`

### Prescriptions
- `POST /api/prescriptions` — Doctor creates Rx (one per appointment) with items
- `GET /api/prescriptions` — Scoped list (patient/doctor/admin)
- `GET /api/prescriptions/:id` — Detailed Rx with items
- `GET /api/prescriptions/:id/print` — Print-friendly HTML prescription

### Pharmacy & Orders
- `GET /api/medicines` — Paginated search with `low_stock`, `out_of_stock`, `expired` flags
- `POST /api/medicines` — Pharmacist/Admin creates medicine
- `PUT /api/medicines/:id` — Pharmacist/Admin updates medicine
- `DELETE /api/medicines/:id` — Soft delete (`is_active=false`)
- `POST /api/orders` — Transactional order (`SELECT ... FOR UPDATE`), rejects expired/out-of-stock/qty>stock, decrements stock
- `GET /api/orders` — Patient own / Pharmacist & Admin all
- `PUT /api/orders/:id/status` — Pharmacist/Admin marks `DELIVERED` or `CANCELLED`

### Labs
- `GET /api/lab-tests` — List available lab tests
- `POST /api/lab-bookings` — Patient books or Doctor orders lab test
- `GET /api/lab-bookings` — Scoped lab bookings list
- `PUT /api/lab-bookings/:id/status` — Pharmacist/Admin updates status & report URL
- `GET /api/lab-bookings/:id/report` — Serves downloadable PDF report

### Dashboards & Admin
- `GET /api/dashboard/patient` — Patient KPIs, next appt, recent visits, notification count
- `GET /api/dashboard/doctor` — Doctor today counts & queue
- `GET /api/dashboard/pharmacist` — Pharmacist stock & order alerts
- `GET /api/admin/stats` — Hospital KPIs, revenue, latest appts, low stock, recent users
- `GET /api/admin/appointments-7d` — 7-day appointment counts
- `GET /api/admin/patients-by-department` — Patient counts by specialization
- `GET/POST/PUT /api/admin/doctors` — Doctor management
- `GET/POST /api/admin/pharmacists` — Pharmacist management
- `GET/PUT /api/admin/patients` — Patient management (with `total_visits`)
- `PUT /api/admin/users/:id/toggle-active` — Activate/deactivate user
- `GET /api/admin/export/appointments.csv` — CSV export

### AI Copilot (MediBot)
- `POST /api/ai/chat` — Role-scoped workflow assistant (`LOGIN`, `PATIENT`, `DOCTOR`, `PHARMACIST`, `ADMIN`) with deterministic DB-backed answers, quick actions, and clinical safety guardrails
