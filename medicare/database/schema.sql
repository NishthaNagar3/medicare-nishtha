DROP TABLE IF EXISTS reviews, lab_bookings, lab_tests, order_items, orders, prescription_items, prescriptions, appointments, medicines, patients, doctors, users CASCADE;
DROP TYPE IF EXISTS user_role, appointment_status, order_status, lab_booking_status CASCADE;

CREATE TYPE user_role AS ENUM ('ADMIN', 'DOCTOR', 'PATIENT', 'PHARMACIST');
CREATE TYPE appointment_status AS ENUM ('CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW');
CREATE TYPE order_status AS ENUM ('PENDING', 'DELIVERED', 'CANCELLED');
CREATE TYPE lab_booking_status AS ENUM ('BOOKED', 'SAMPLE_COLLECTED', 'REPORT_READY');

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  role user_role NOT NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  phone VARCHAR(20),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE doctors (
  id SERIAL PRIMARY KEY,
  user_id INT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  specialization VARCHAR(100) NOT NULL,
  qualifications VARCHAR(200) NOT NULL,
  experience_years INT NOT NULL DEFAULT 0,
  consultation_fee NUMERIC(10,2) NOT NULL CHECK (consultation_fee >= 0),
  rating NUMERIC(3,2) NOT NULL DEFAULT 4.5,
  bio TEXT,
  timings JSONB NOT NULL,
  weekly_off VARCHAR(20) NOT NULL DEFAULT 'Sunday',
  is_available BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_doctors_specialization ON doctors(specialization);

CREATE TABLE patients (
  id SERIAL PRIMARY KEY,
  user_id INT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  age INT CHECK (age >= 0),
  gender VARCHAR(20),
  blood_group VARCHAR(10),
  address TEXT,
  allergies TEXT,
  emergency_contact VARCHAR(100)
);

CREATE TABLE medicines (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(80) NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  expiry_date DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE appointments (
  id SERIAL PRIMARY KEY,
  patient_id INT NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id INT NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  appointment_date DATE NOT NULL,
  slot_time VARCHAR(10) NOT NULL,
  reason TEXT,
  status appointment_status NOT NULL DEFAULT 'CONFIRMED',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_appointments_unique_slot
  ON appointments(doctor_id, appointment_date, slot_time)
  WHERE status <> 'CANCELLED';

CREATE INDEX idx_appointments_doctor_date ON appointments(doctor_id, appointment_date);

CREATE TABLE prescriptions (
  id SERIAL PRIMARY KEY,
  appointment_id INT UNIQUE NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  doctor_id INT NOT NULL REFERENCES doctors(id),
  patient_id INT NOT NULL REFERENCES patients(id),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE prescription_items (
  id SERIAL PRIMARY KEY,
  prescription_id INT NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
  medicine_id INT NOT NULL REFERENCES medicines(id),
  dose VARCHAR(80) NOT NULL,
  frequency VARCHAR(80) NOT NULL,
  duration VARCHAR(80) NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0)
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  patient_id INT NOT NULL REFERENCES patients(id),
  prescription_id INT REFERENCES prescriptions(id),
  total_amount NUMERIC(10,2) NOT NULL CHECK (total_amount >= 0),
  status order_status NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  medicine_id INT NOT NULL REFERENCES medicines(id),
  qty INT NOT NULL CHECK (qty > 0),
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0)
);

CREATE TABLE lab_tests (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  turnaround_hours INT NOT NULL DEFAULT 24
);

CREATE TABLE lab_bookings (
  id SERIAL PRIMARY KEY,
  patient_id INT NOT NULL REFERENCES patients(id),
  lab_test_id INT NOT NULL REFERENCES lab_tests(id),
  booking_date DATE NOT NULL,
  status lab_booking_status NOT NULL DEFAULT 'BOOKED',
  report_url TEXT,
  ordered_by_doctor_id INT REFERENCES doctors(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE reviews (
  id SERIAL PRIMARY KEY,
  doctor_id INT NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  patient_id INT NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
