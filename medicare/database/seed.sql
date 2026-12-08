--
-- PostgreSQL database dump
--


-- Dumped from database version 19.0
-- Dumped by pg_dump version 19.0

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.users VALUES (2, 'PHARMACIST', 'Rohan Verma', 'pharma@medicare.in', '$2b$10$nDP9TrLepVHc6EZSAk0wFOagPDzTyfilgL5gkFxCbuZ.zBS7F8SMS', '9800000002', true, '2026-12-08 19:49:50.003894+05:30', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.users VALUES (3, 'DOCTOR', 'Dr. Arjun Rao', 'dr.rao@medicare.in', '$2b$10$cHwrSv1nYvFKF1j3ZOoOqeuVG5.kQ0syhaTn8G6T6U2b6hz6mr9sy', '9811100001', true, '2026-12-08 19:49:50.003894+05:30', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.users VALUES (4, 'DOCTOR', 'Dr. Meera Iyer', 'dr.iyer@medicare.in', '$2b$10$cHwrSv1nYvFKF1j3ZOoOqeuVG5.kQ0syhaTn8G6T6U2b6hz6mr9sy', '9811100002', true, '2026-12-08 19:49:50.003894+05:30', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.users VALUES (5, 'DOCTOR', 'Dr. Kabir Sen', 'dr.sen@medicare.in', '$2b$10$cHwrSv1nYvFKF1j3ZOoOqeuVG5.kQ0syhaTn8G6T6U2b6hz6mr9sy', '9811100003', true, '2026-12-08 19:49:50.003894+05:30', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.users VALUES (6, 'DOCTOR', 'Dr. Vikram Joshi', 'dr.joshi@medicare.in', '$2b$10$cHwrSv1nYvFKF1j3ZOoOqeuVG5.kQ0syhaTn8G6T6U2b6hz6mr9sy', '9811100004', true, '2026-12-08 19:49:50.003894+05:30', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.users VALUES (7, 'DOCTOR', 'Dr. Ananya Nair', 'dr.nair@medicare.in', '$2b$10$cHwrSv1nYvFKF1j3ZOoOqeuVG5.kQ0syhaTn8G6T6U2b6hz6mr9sy', '9811100005', true, '2026-12-08 19:49:50.003894+05:30', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.users VALUES (8, 'DOCTOR', 'Dr. Siddharth Roy', 'dr.roy@medicare.in', '$2b$10$cHwrSv1nYvFKF1j3ZOoOqeuVG5.kQ0syhaTn8G6T6U2b6hz6mr9sy', '9811100006', true, '2026-12-08 19:49:50.003894+05:30', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.users VALUES (9, 'PATIENT', 'Priya Sharma', 'priya@medicare.in', '$2b$10$NYA22Ah.dnmcbOYfX4dHOOAEGdPCaQ/nsCOXana5h.tIiOON/kwee', '9822200001', true, '2026-12-08 19:49:50.003894+05:30', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.users VALUES (10, 'PATIENT', 'Rahul Mehta', 'rahul@medicare.in', '$2b$10$NYA22Ah.dnmcbOYfX4dHOOAEGdPCaQ/nsCOXana5h.tIiOON/kwee', '9822200002', true, '2026-12-08 19:49:50.003894+05:30', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.users VALUES (11, 'PATIENT', 'Sneha Patel', 'sneha@medicare.in', '$2b$10$NYA22Ah.dnmcbOYfX4dHOOAEGdPCaQ/nsCOXana5h.tIiOON/kwee', '9822200003', true, '2026-12-08 19:49:50.003894+05:30', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.users VALUES (12, 'PATIENT', 'Amitabh Das', 'amitabh@medicare.in', '$2b$10$NYA22Ah.dnmcbOYfX4dHOOAEGdPCaQ/nsCOXana5h.tIiOON/kwee', '9822200004', true, '2026-12-08 19:49:50.003894+05:30', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.users VALUES (13, 'PATIENT', 'Kavya Reddy', 'kavya@medicare.in', '$2b$10$NYA22Ah.dnmcbOYfX4dHOOAEGdPCaQ/nsCOXana5h.tIiOON/kwee', '9822200005', true, '2026-12-08 19:49:50.003894+05:30', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.users VALUES (1, 'ADMIN', 'Admin', 'admin@medicare.in', '$2b$10$64m4oWw3aNs.PuIdbFlGvOnJoyii3sSokJDFTD9iQWVTMTW8XRXM6', '9800000001', true, '2026-12-08 19:49:50.003894+05:30', '2026-12-08 19:55:00.485654+05:30');


--
-- Data for Name: doctors; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.doctors VALUES (1, 3, 'Cardiology', 'MD, DM (Cardiology)', 14, 1200.00, 4.90, 'Senior interventional cardiologist specializing in preventive heart care.', '{"end": "17:00", "start": "09:00", "slot_minutes": 30}', 'Sunday', true);
INSERT INTO public.doctors VALUES (2, 4, 'Dermatology', 'MBBS, MD (Dermatology)', 9, 800.00, 4.70, 'Clinical dermatologist focused on acne, eczema, and skin allergies.', '{"end": "18:00", "start": "10:00", "slot_minutes": 30}', 'Sunday', true);
INSERT INTO public.doctors VALUES (3, 5, 'Pediatrics', 'MBBS, MD (Pediatrics)', 11, 700.00, 4.80, 'Child health specialist covering immunization and pediatric nutrition.', '{"end": "16:00", "start": "09:00", "slot_minutes": 30}', 'Sunday', true);
INSERT INTO public.doctors VALUES (4, 6, 'Orthopedics', 'MS (Orthopedics)', 16, 1000.00, 4.60, 'Joint replacement, sports injury, and spine rehabilitation specialist.', '{"end": "17:30", "start": "09:30", "slot_minutes": 30}', 'Sunday', true);
INSERT INTO public.doctors VALUES (5, 7, 'General Physician', 'MBBS, MD (Internal Medicine)', 8, 500.00, 4.80, 'Primary care physician for fever, infections, diabetes, and hypertension.', '{"end": "18:00", "start": "08:00", "slot_minutes": 30}', 'Sunday', true);
INSERT INTO public.doctors VALUES (6, 8, 'Neurology', 'DM (Neurology)', 12, 1300.00, 4.90, 'Migraine, epilepsy, stroke recovery, and neuromuscular disorders expert.', '{"end": "17:00", "start": "10:00", "slot_minutes": 30}', 'Sunday', true);


--
-- Data for Name: patients; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.patients VALUES (1, 9, 29, 'Female', 'O+', '12 MG Road, Bengaluru', 'Penicillin', '9822200099');
INSERT INTO public.patients VALUES (2, 10, 35, 'Male', 'A+', '44 Indiranagar, Bengaluru', 'None', '9822200098');
INSERT INTO public.patients VALUES (3, 11, 42, 'Female', 'B+', '88 Koramangala, Bengaluru', 'Sulfa drugs', '9822200097');
INSERT INTO public.patients VALUES (4, 12, 56, 'Male', 'AB+', '19 Jayanagar, Bengaluru', 'Aspirin', '9822200096');
INSERT INTO public.patients VALUES (5, 13, 24, 'Female', 'O-', '7 Whitefield, Bengaluru', 'Peanuts', '9822200095');


--
-- Data for Name: appointments; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.appointments VALUES (1, 1, 1, '2026-12-03', '10:00', 'Chest tightness checkup', 'COMPLETED', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.appointments VALUES (2, 2, 5, '2026-12-04', '09:00', 'High fever and fatigue', 'COMPLETED', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.appointments VALUES (3, 3, 2, '2026-12-05', '11:00', 'Persistent skin rash', 'COMPLETED', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.appointments VALUES (4, 4, 6, '2026-12-05', '10:30', 'Frequent migraines', 'COMPLETED', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.appointments VALUES (5, 5, 3, '2026-12-07', '14:00', 'Pediatric wellness consult', 'COMPLETED', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.appointments VALUES (6, 1, 5, '2026-12-07', '15:00', 'Seasonal cold', 'CANCELLED', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.appointments VALUES (7, 2, 4, '2026-12-02', '10:00', 'Knee pain after run', 'NO_SHOW', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.appointments VALUES (9, 2, 1, '2026-12-08', '12:00', 'Blood pressure review', 'CONFIRMED', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.appointments VALUES (10, 3, 5, '2026-12-08', '10:30', 'Viral fever symptoms', 'CONFIRMED', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.appointments VALUES (11, 4, 4, '2026-12-08', '15:00', 'Shoulder stiffness', 'CONFIRMED', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.appointments VALUES (12, 5, 2, '2026-12-09', '11:30', 'Acne treatment plan', 'CONFIRMED', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.appointments VALUES (13, 1, 6, '2026-12-10', '14:00', 'Headache evaluation', 'CONFIRMED', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.appointments VALUES (14, 3, 3, '2026-12-11', '10:00', 'Child vaccination schedule', 'CONFIRMED', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.appointments VALUES (15, 4, 1, '2026-12-12', '16:00', 'Routine cardiac screening', 'CONFIRMED', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.appointments VALUES (16, 1, 1, '2026-12-09', '09:00', '', 'CONFIRMED', '2026-12-08 19:50:30.318598+05:30');
INSERT INTO public.appointments VALUES (8, 1, 1, '2026-12-08', '11:30', 'ECG follow-up', 'COMPLETED', '2026-12-08 19:49:50.003894+05:30');


--
-- Data for Name: lab_tests; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.lab_tests VALUES (1, 'Complete Blood Count (CBC)', 'Evaluates red/white blood cells and platelets', 450.00, 12);
INSERT INTO public.lab_tests VALUES (2, 'Lipid Profile', 'Cholesterol, HDL, LDL, and triglycerides panel', 750.00, 24);
INSERT INTO public.lab_tests VALUES (3, 'HbA1c (Glycated Hemoglobin)', '3-month average blood sugar control test', 600.00, 24);
INSERT INTO public.lab_tests VALUES (4, 'Thyroid Function Test (TFT)', 'TSH, T3, and T4 hormone levels', 850.00, 24);
INSERT INTO public.lab_tests VALUES (5, 'Liver Function Test (LFT)', 'Enzymes, bilirubin, and protein markers', 700.00, 24);
INSERT INTO public.lab_tests VALUES (6, 'Vitamin D (25-OH)', 'Measures serum vitamin D deficiency', 1100.00, 36);
INSERT INTO public.lab_tests VALUES (7, 'ECG (12-Lead)', 'Resting cardiac electrical activity scan', 500.00, 4);


--
-- Data for Name: lab_bookings; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.lab_bookings VALUES (1, 1, 2, '2026-12-05', 'REPORT_READY', '/api/lab-bookings/1/report', 1, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.lab_bookings VALUES (2, 2, 1, '2026-12-08', 'SAMPLE_COLLECTED', NULL, NULL, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.lab_bookings VALUES (3, 1, 7, '2026-12-09', 'BOOKED', NULL, 1, '2026-12-08 19:49:50.003894+05:30');


--
-- Data for Name: medicines; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.medicines VALUES (1, 'Paracetamol 500mg', 'Analgesic', 'Fever and mild pain relief', 25.00, 120, '2027-12-08', true, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.medicines VALUES (2, 'Amoxicillin 500mg', 'Antibiotic', 'Broad-spectrum bacterial infection treatment', 85.00, 60, '2027-10-04', true, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.medicines VALUES (3, 'Atorvastatin 10mg', 'Cardiovascular', 'Cholesterol lowering statin', 140.00, 45, '2028-01-12', true, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.medicines VALUES (4, 'Metformin 500mg', 'Diabetes', 'Blood glucose control', 60.00, 90, '2028-02-01', true, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.medicines VALUES (5, 'Cetirizine 10mg', 'Antihistamine', 'Allergy and cold relief', 35.00, 80, '2027-11-23', true, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.medicines VALUES (6, 'Omeprazole 20mg', 'Gastro', 'Acid reflux and ulcer relief', 55.00, 70, '2027-10-24', true, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.medicines VALUES (7, 'Azithromycin 500mg', 'Antibiotic', 'Respiratory and throat infections', 110.00, 5, '2027-08-05', true, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.medicines VALUES (8, 'Ibuprofen 400mg', 'NSAID', 'Anti-inflammatory pain reliever', 40.00, 0, '2027-09-14', true, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.medicines VALUES (9, 'Expired Cough Syrup', 'Respiratory', 'Legacy cough suppressant batch', 65.00, 15, '2026-11-08', true, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.medicines VALUES (10, 'Losartan 50mg', 'Cardiovascular', 'Blood pressure management', 120.00, 55, '2027-12-23', true, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.medicines VALUES (11, 'Vitamin D3 60000IU', 'Supplement', 'Weekly vitamin D supplement', 95.00, 40, '2028-04-21', true, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.medicines VALUES (12, 'Montelukast 10mg', 'Respiratory', 'Asthma and allergic rhinitis control', 130.00, 35, '2027-10-14', true, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.medicines VALUES (13, 'Clopidogrel 75mg', 'Cardiovascular', 'Antiplatelet heart protection', 150.00, 50, '2027-12-03', true, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.medicines VALUES (14, 'Pantoprazole 40mg', 'Gastro', 'Gastric acid inhibitor', 75.00, 65, '2027-11-03', true, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.medicines VALUES (15, 'Calcium + D3 Tablets', 'Supplement', 'Bone health supplement', 160.00, 48, '2028-03-02', true, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.medicines VALUES (16, 'Ciprofloxacin 500mg', 'Antibiotic', 'Urinary and GI bacterial infections', 90.00, 30, '2027-09-24', true, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.medicines VALUES (17, 'Sumatriptan 50mg', 'Neurology', 'Acute migraine relief', 210.00, 22, '2027-11-13', true, '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.medicines VALUES (18, 'Hydrocortisone Cream 1%', 'Dermatology', 'Topical skin inflammation cream', 80.00, 28, '2027-09-04', true, '2026-12-08 19:49:50.003894+05:30');


--
-- Data for Name: prescriptions; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.prescriptions VALUES (1, 1, 1, 1, 'Monitor BP daily, low-sodium diet, repeat lipid profile in 4 weeks.', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.prescriptions VALUES (2, 2, 5, 2, 'Hydrate well and rest for 3 days. Follow up if fever persists.', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.prescriptions VALUES (3, 3, 2, 3, 'Apply cream thinly twice daily; avoid direct sun exposure.', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.prescriptions VALUES (4, 4, 6, 4, 'Maintain sleep hygiene and headache diary.', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.prescriptions VALUES (5, 8, 1, 1, 'Prescription Test ', '2026-12-08 19:54:26.300315+05:30');


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.orders VALUES (1, 1, 1, 430.00, 'DELIVERED', '2026-12-04 19:49:50.003894+05:30');
INSERT INTO public.orders VALUES (2, 2, 2, 85.00, 'PENDING', '2026-12-07 19:49:50.003894+05:30');


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.order_items VALUES (1, 1, 3, 2, 140.00);
INSERT INTO public.order_items VALUES (2, 1, 13, 1, 150.00);
INSERT INTO public.order_items VALUES (3, 2, 1, 2, 25.00);
INSERT INTO public.order_items VALUES (4, 2, 5, 1, 35.00);


--
-- Data for Name: prescription_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.prescription_items VALUES (1, 1, 3, '10mg', 'Once daily at night', '30 days', 30);
INSERT INTO public.prescription_items VALUES (2, 1, 13, '75mg', 'Once daily after lunch', '30 days', 30);
INSERT INTO public.prescription_items VALUES (3, 2, 1, '500mg', 'SOS / 3 times daily', '5 days', 15);
INSERT INTO public.prescription_items VALUES (4, 2, 5, '10mg', 'Once daily at night', '5 days', 5);
INSERT INTO public.prescription_items VALUES (5, 2, 6, '20mg', 'Before breakfast', '5 days', 5);
INSERT INTO public.prescription_items VALUES (6, 3, 18, 'Thin layer', 'Twice daily', '14 days', 1);
INSERT INTO public.prescription_items VALUES (7, 3, 5, '10mg', 'Once daily', '10 days', 10);
INSERT INTO public.prescription_items VALUES (8, 4, 17, '50mg', 'At onset of migraine', '10 days', 6);
INSERT INTO public.prescription_items VALUES (9, 4, 11, '60000IU', 'Once weekly', '4 weeks', 4);
INSERT INTO public.prescription_items VALUES (10, 5, 2, '500mg', 'Once daily', '5 days', 5);


--
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.reviews VALUES (1, 1, 1, 5, 'Very thorough explanation of my ECG and treatment plan.', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.reviews VALUES (2, 1, 2, 5, 'Calm, punctual, and deeply knowledgeable cardiologist.', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.reviews VALUES (3, 2, 3, 5, 'My skin cleared up within two weeks.', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.reviews VALUES (4, 2, 5, 4, 'Helpful advice and minimal wait time.', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.reviews VALUES (5, 3, 5, 5, 'Great with kids and answered every question patiently.', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.reviews VALUES (6, 3, 3, 5, 'Clear immunization guidance.', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.reviews VALUES (7, 4, 4, 4, 'Practical physiotherapy exercises alongside meds.', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.reviews VALUES (8, 4, 2, 5, 'Accurate diagnosis for my knee pain.', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.reviews VALUES (9, 5, 2, 5, 'Quick diagnosis and effective fever medication.', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.reviews VALUES (10, 5, 1, 5, 'Warm, attentive primary care physician.', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.reviews VALUES (11, 6, 4, 5, 'Finally got my chronic migraines under control.', '2026-12-08 19:49:50.003894+05:30');
INSERT INTO public.reviews VALUES (12, 6, 1, 5, 'Detailed neurological assessment.', '2026-12-08 19:49:50.003894+05:30');


--
-- Name: appointments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.appointments_id_seq', 16, true);


--
-- Name: doctors_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.doctors_id_seq', 6, true);


--
-- Name: lab_bookings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.lab_bookings_id_seq', 3, true);


--
-- Name: lab_tests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.lab_tests_id_seq', 7, true);


--
-- Name: medicines_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.medicines_id_seq', 18, true);


--
-- Name: order_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.order_items_id_seq', 4, true);


--
-- Name: orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.orders_id_seq', 2, true);


--
-- Name: patients_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.patients_id_seq', 5, true);


--
-- Name: prescription_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.prescription_items_id_seq', 10, true);


--
-- Name: prescriptions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.prescriptions_id_seq', 5, true);


--
-- Name: reviews_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.reviews_id_seq', 12, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 13, true);


--
-- PostgreSQL database dump complete
--


