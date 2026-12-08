--
-- PostgreSQL database dump
--

\restrict EylGcHqn1uKBI2o2Troxm1hUPqZw9fpo5lY7hLhPybovJ4mTLOdTZTILKP1xfjQ

-- Dumped from database version 16.15 (Ubuntu 16.15-0ubuntu0.24.04.1)
-- Dumped by pg_dump version 16.15 (Ubuntu 16.15-0ubuntu0.24.04.1)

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
-- Name: appointment_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.appointment_status AS ENUM (
    'CONFIRMED',
    'COMPLETED',
    'CANCELLED',
    'NO_SHOW'
);


ALTER TYPE public.appointment_status OWNER TO postgres;

--
-- Name: lab_booking_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.lab_booking_status AS ENUM (
    'BOOKED',
    'SAMPLE_COLLECTED',
    'REPORT_READY'
);


ALTER TYPE public.lab_booking_status OWNER TO postgres;

--
-- Name: order_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.order_status AS ENUM (
    'PENDING',
    'DELIVERED',
    'CANCELLED'
);


ALTER TYPE public.order_status OWNER TO postgres;

--
-- Name: user_role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.user_role AS ENUM (
    'ADMIN',
    'DOCTOR',
    'PATIENT',
    'PHARMACIST'
);


ALTER TYPE public.user_role OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: appointments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.appointments (
    id integer NOT NULL,
    patient_id integer NOT NULL,
    doctor_id integer NOT NULL,
    appointment_date date NOT NULL,
    slot_time character varying(10) NOT NULL,
    reason text,
    status public.appointment_status DEFAULT 'CONFIRMED'::public.appointment_status NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.appointments OWNER TO postgres;

--
-- Name: appointments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.appointments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.appointments_id_seq OWNER TO postgres;

--
-- Name: appointments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.appointments_id_seq OWNED BY public.appointments.id;


--
-- Name: doctors; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.doctors (
    id integer NOT NULL,
    user_id integer NOT NULL,
    specialization character varying(100) NOT NULL,
    qualifications character varying(200) NOT NULL,
    experience_years integer DEFAULT 0 NOT NULL,
    consultation_fee numeric(10,2) NOT NULL,
    rating numeric(3,2) DEFAULT 4.5 NOT NULL,
    bio text,
    timings jsonb NOT NULL,
    weekly_off character varying(20) DEFAULT 'Sunday'::character varying NOT NULL,
    is_available boolean DEFAULT true NOT NULL,
    CONSTRAINT doctors_consultation_fee_check CHECK ((consultation_fee >= (0)::numeric))
);


ALTER TABLE public.doctors OWNER TO postgres;

--
-- Name: doctors_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.doctors_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.doctors_id_seq OWNER TO postgres;

--
-- Name: doctors_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.doctors_id_seq OWNED BY public.doctors.id;


--
-- Name: lab_bookings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lab_bookings (
    id integer NOT NULL,
    patient_id integer NOT NULL,
    lab_test_id integer NOT NULL,
    booking_date date NOT NULL,
    status public.lab_booking_status DEFAULT 'BOOKED'::public.lab_booking_status NOT NULL,
    report_url text,
    ordered_by_doctor_id integer,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.lab_bookings OWNER TO postgres;

--
-- Name: lab_bookings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.lab_bookings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.lab_bookings_id_seq OWNER TO postgres;

--
-- Name: lab_bookings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.lab_bookings_id_seq OWNED BY public.lab_bookings.id;


--
-- Name: lab_tests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lab_tests (
    id integer NOT NULL,
    name character varying(150) NOT NULL,
    description text,
    price numeric(10,2) NOT NULL,
    turnaround_hours integer DEFAULT 24 NOT NULL,
    CONSTRAINT lab_tests_price_check CHECK ((price >= (0)::numeric))
);


ALTER TABLE public.lab_tests OWNER TO postgres;

--
-- Name: lab_tests_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.lab_tests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.lab_tests_id_seq OWNER TO postgres;

--
-- Name: lab_tests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.lab_tests_id_seq OWNED BY public.lab_tests.id;


--
-- Name: medicines; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.medicines (
    id integer NOT NULL,
    name character varying(150) NOT NULL,
    category character varying(80) NOT NULL,
    description text,
    price numeric(10,2) NOT NULL,
    stock integer DEFAULT 0 NOT NULL,
    expiry_date date NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT medicines_price_check CHECK ((price >= (0)::numeric)),
    CONSTRAINT medicines_stock_check CHECK ((stock >= 0))
);


ALTER TABLE public.medicines OWNER TO postgres;

--
-- Name: medicines_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.medicines_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.medicines_id_seq OWNER TO postgres;

--
-- Name: medicines_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.medicines_id_seq OWNED BY public.medicines.id;


--
-- Name: order_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_items (
    id integer NOT NULL,
    order_id integer NOT NULL,
    medicine_id integer NOT NULL,
    qty integer NOT NULL,
    price numeric(10,2) NOT NULL,
    CONSTRAINT order_items_price_check CHECK ((price >= (0)::numeric)),
    CONSTRAINT order_items_qty_check CHECK ((qty > 0))
);


ALTER TABLE public.order_items OWNER TO postgres;

--
-- Name: order_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.order_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.order_items_id_seq OWNER TO postgres;

--
-- Name: order_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.order_items_id_seq OWNED BY public.order_items.id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orders (
    id integer NOT NULL,
    patient_id integer NOT NULL,
    prescription_id integer,
    total_amount numeric(10,2) NOT NULL,
    status public.order_status DEFAULT 'PENDING'::public.order_status NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT orders_total_amount_check CHECK ((total_amount >= (0)::numeric))
);


ALTER TABLE public.orders OWNER TO postgres;

--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.orders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.orders_id_seq OWNER TO postgres;

--
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- Name: patients; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.patients (
    id integer NOT NULL,
    user_id integer NOT NULL,
    age integer,
    gender character varying(20),
    blood_group character varying(10),
    address text,
    allergies text,
    emergency_contact character varying(100),
    CONSTRAINT patients_age_check CHECK ((age >= 0))
);


ALTER TABLE public.patients OWNER TO postgres;

--
-- Name: patients_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.patients_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.patients_id_seq OWNER TO postgres;

--
-- Name: patients_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.patients_id_seq OWNED BY public.patients.id;


--
-- Name: prescription_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.prescription_items (
    id integer NOT NULL,
    prescription_id integer NOT NULL,
    medicine_id integer NOT NULL,
    dose character varying(80) NOT NULL,
    frequency character varying(80) NOT NULL,
    duration character varying(80) NOT NULL,
    quantity integer NOT NULL,
    CONSTRAINT prescription_items_quantity_check CHECK ((quantity > 0))
);


ALTER TABLE public.prescription_items OWNER TO postgres;

--
-- Name: prescription_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.prescription_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.prescription_items_id_seq OWNER TO postgres;

--
-- Name: prescription_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.prescription_items_id_seq OWNED BY public.prescription_items.id;


--
-- Name: prescriptions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.prescriptions (
    id integer NOT NULL,
    appointment_id integer NOT NULL,
    doctor_id integer NOT NULL,
    patient_id integer NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.prescriptions OWNER TO postgres;

--
-- Name: prescriptions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.prescriptions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.prescriptions_id_seq OWNER TO postgres;

--
-- Name: prescriptions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.prescriptions_id_seq OWNED BY public.prescriptions.id;


--
-- Name: reviews; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.reviews (
    id integer NOT NULL,
    doctor_id integer NOT NULL,
    patient_id integer NOT NULL,
    rating integer NOT NULL,
    comment text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT reviews_rating_check CHECK (((rating >= 1) AND (rating <= 5)))
);


ALTER TABLE public.reviews OWNER TO postgres;

--
-- Name: reviews_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.reviews_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.reviews_id_seq OWNER TO postgres;

--
-- Name: reviews_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.reviews_id_seq OWNED BY public.reviews.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    role public.user_role NOT NULL,
    name character varying(120) NOT NULL,
    email character varying(180) NOT NULL,
    password_hash text NOT NULL,
    phone character varying(20),
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: appointments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appointments ALTER COLUMN id SET DEFAULT nextval('public.appointments_id_seq'::regclass);


--
-- Name: doctors id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors ALTER COLUMN id SET DEFAULT nextval('public.doctors_id_seq'::regclass);


--
-- Name: lab_bookings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_bookings ALTER COLUMN id SET DEFAULT nextval('public.lab_bookings_id_seq'::regclass);


--
-- Name: lab_tests id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_tests ALTER COLUMN id SET DEFAULT nextval('public.lab_tests_id_seq'::regclass);


--
-- Name: medicines id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medicines ALTER COLUMN id SET DEFAULT nextval('public.medicines_id_seq'::regclass);


--
-- Name: order_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items ALTER COLUMN id SET DEFAULT nextval('public.order_items_id_seq'::regclass);


--
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- Name: patients id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patients ALTER COLUMN id SET DEFAULT nextval('public.patients_id_seq'::regclass);


--
-- Name: prescription_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescription_items ALTER COLUMN id SET DEFAULT nextval('public.prescription_items_id_seq'::regclass);


--
-- Name: prescriptions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescriptions ALTER COLUMN id SET DEFAULT nextval('public.prescriptions_id_seq'::regclass);


--
-- Name: reviews id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reviews ALTER COLUMN id SET DEFAULT nextval('public.reviews_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: appointments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.appointments (id, patient_id, doctor_id, appointment_date, slot_time, reason, status, created_at) FROM stdin;
1	1	1	2026-12-02	10:00	Chest tightness checkup	COMPLETED	2026-12-07 15:43:28.789933+00
2	2	5	2026-12-03	09:00	High fever and fatigue	COMPLETED	2026-12-07 15:43:28.789933+00
3	3	2	2026-12-04	11:00	Persistent skin rash	COMPLETED	2026-12-07 15:43:28.789933+00
4	4	6	2026-12-05	10:30	Frequent migraines	COMPLETED	2026-12-07 15:43:28.789933+00
5	5	3	2026-12-06	14:00	Pediatric wellness consult	COMPLETED	2026-12-07 15:43:28.789933+00
6	1	5	2026-12-06	15:00	Seasonal cold	CANCELLED	2026-12-07 15:43:28.789933+00
7	2	4	2026-12-01	10:00	Knee pain after run	NO_SHOW	2026-12-07 15:43:28.789933+00
8	1	1	2026-12-07	11:30	ECG follow-up	CONFIRMED	2026-12-07 15:43:28.789933+00
9	2	1	2026-12-07	12:00	Blood pressure review	CONFIRMED	2026-12-07 15:43:28.789933+00
10	3	5	2026-12-07	10:30	Viral fever symptoms	CONFIRMED	2026-12-07 15:43:28.789933+00
11	4	4	2026-12-07	15:00	Shoulder stiffness	CONFIRMED	2026-12-07 15:43:28.789933+00
12	5	2	2026-12-08	11:30	Acne treatment plan	CONFIRMED	2026-12-07 15:43:28.789933+00
13	1	6	2026-12-09	14:00	Headache evaluation	CONFIRMED	2026-12-07 15:43:28.789933+00
14	3	3	2026-12-10	10:00	Child vaccination schedule	CONFIRMED	2026-12-07 15:43:28.789933+00
15	4	1	2026-12-11	16:00	Routine cardiac screening	CONFIRMED	2026-12-07 15:43:28.789933+00
\.


--
-- Data for Name: doctors; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.doctors (id, user_id, specialization, qualifications, experience_years, consultation_fee, rating, bio, timings, weekly_off, is_available) FROM stdin;
1	3	Cardiology	MD, DM (Cardiology)	14	1200.00	4.90	Senior interventional cardiologist specializing in preventive heart care.	{"end": "17:00", "start": "09:00", "slot_minutes": 30}	Sunday	t
2	4	Dermatology	MBBS, MD (Dermatology)	9	800.00	4.70	Clinical dermatologist focused on acne, eczema, and skin allergies.	{"end": "18:00", "start": "10:00", "slot_minutes": 30}	Sunday	t
3	5	Pediatrics	MBBS, MD (Pediatrics)	11	700.00	4.80	Child health specialist covering immunization and pediatric nutrition.	{"end": "16:00", "start": "09:00", "slot_minutes": 30}	Sunday	t
4	6	Orthopedics	MS (Orthopedics)	16	1000.00	4.60	Joint replacement, sports injury, and spine rehabilitation specialist.	{"end": "17:30", "start": "09:30", "slot_minutes": 30}	Sunday	t
5	7	General Physician	MBBS, MD (Internal Medicine)	8	500.00	4.80	Primary care physician for fever, infections, diabetes, and hypertension.	{"end": "18:00", "start": "08:00", "slot_minutes": 30}	Sunday	t
6	8	Neurology	DM (Neurology)	12	1300.00	4.90	Migraine, epilepsy, stroke recovery, and neuromuscular disorders expert.	{"end": "17:00", "start": "10:00", "slot_minutes": 30}	Sunday	t
\.


--
-- Data for Name: lab_bookings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lab_bookings (id, patient_id, lab_test_id, booking_date, status, report_url, ordered_by_doctor_id, created_at) FROM stdin;
1	1	2	2026-12-04	REPORT_READY	/api/lab-bookings/1/report	1	2026-12-07 15:43:28.789933+00
2	2	1	2026-12-07	SAMPLE_COLLECTED	\N	\N	2026-12-07 15:43:28.789933+00
3	1	7	2026-12-08	BOOKED	\N	1	2026-12-07 15:43:28.789933+00
\.


--
-- Data for Name: lab_tests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lab_tests (id, name, description, price, turnaround_hours) FROM stdin;
1	Complete Blood Count (CBC)	Evaluates red/white blood cells and platelets	450.00	12
2	Lipid Profile	Cholesterol, HDL, LDL, and triglycerides panel	750.00	24
3	HbA1c (Glycated Hemoglobin)	3-month average blood sugar control test	600.00	24
4	Thyroid Function Test (TFT)	TSH, T3, and T4 hormone levels	850.00	24
5	Liver Function Test (LFT)	Enzymes, bilirubin, and protein markers	700.00	24
6	Vitamin D (25-OH)	Measures serum vitamin D deficiency	1100.00	36
7	ECG (12-Lead)	Resting cardiac electrical activity scan	500.00	4
\.


--
-- Data for Name: medicines; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.medicines (id, name, category, description, price, stock, expiry_date, is_active, created_at) FROM stdin;
1	Paracetamol 500mg	Analgesic	Fever and mild pain relief	25.00	120	2027-12-07	t	2026-12-07 15:43:28.789933+00
2	Amoxicillin 500mg	Antibiotic	Broad-spectrum bacterial infection treatment	85.00	60	2027-10-03	t	2026-12-07 15:43:28.789933+00
3	Atorvastatin 10mg	Cardiovascular	Cholesterol lowering statin	140.00	45	2028-01-11	t	2026-12-07 15:43:28.789933+00
4	Metformin 500mg	Diabetes	Blood glucose control	60.00	90	2028-01-31	t	2026-12-07 15:43:28.789933+00
5	Cetirizine 10mg	Antihistamine	Allergy and cold relief	35.00	80	2027-11-22	t	2026-12-07 15:43:28.789933+00
6	Omeprazole 20mg	Gastro	Acid reflux and ulcer relief	55.00	70	2027-10-23	t	2026-12-07 15:43:28.789933+00
7	Azithromycin 500mg	Antibiotic	Respiratory and throat infections	110.00	5	2027-08-04	t	2026-12-07 15:43:28.789933+00
8	Ibuprofen 400mg	NSAID	Anti-inflammatory pain reliever	40.00	0	2027-09-13	t	2026-12-07 15:43:28.789933+00
9	Expired Cough Syrup	Respiratory	Legacy cough suppressant batch	65.00	15	2026-11-07	t	2026-12-07 15:43:28.789933+00
10	Losartan 50mg	Cardiovascular	Blood pressure management	120.00	55	2027-12-22	t	2026-12-07 15:43:28.789933+00
11	Vitamin D3 60000IU	Supplement	Weekly vitamin D supplement	95.00	40	2028-04-20	t	2026-12-07 15:43:28.789933+00
12	Montelukast 10mg	Respiratory	Asthma and allergic rhinitis control	130.00	35	2027-10-13	t	2026-12-07 15:43:28.789933+00
13	Clopidogrel 75mg	Cardiovascular	Antiplatelet heart protection	150.00	50	2027-12-02	t	2026-12-07 15:43:28.789933+00
14	Pantoprazole 40mg	Gastro	Gastric acid inhibitor	75.00	65	2027-11-02	t	2026-12-07 15:43:28.789933+00
15	Calcium + D3 Tablets	Supplement	Bone health supplement	160.00	48	2028-03-01	t	2026-12-07 15:43:28.789933+00
16	Ciprofloxacin 500mg	Antibiotic	Urinary and GI bacterial infections	90.00	30	2027-09-23	t	2026-12-07 15:43:28.789933+00
17	Sumatriptan 50mg	Neurology	Acute migraine relief	210.00	22	2027-11-12	t	2026-12-07 15:43:28.789933+00
18	Hydrocortisone Cream 1%	Dermatology	Topical skin inflammation cream	80.00	28	2027-09-03	t	2026-12-07 15:43:28.789933+00
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_items (id, order_id, medicine_id, qty, price) FROM stdin;
1	1	3	2	140.00
2	1	13	1	150.00
3	2	1	2	25.00
4	2	5	1	35.00
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (id, patient_id, prescription_id, total_amount, status, created_at) FROM stdin;
1	1	1	430.00	DELIVERED	2026-12-03 15:43:28.789933+00
2	2	2	85.00	PENDING	2026-12-06 15:43:28.789933+00
\.


--
-- Data for Name: patients; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.patients (id, user_id, age, gender, blood_group, address, allergies, emergency_contact) FROM stdin;
1	9	29	Female	O+	12 MG Road, Bengaluru	Penicillin	9822200099
2	10	35	Male	A+	44 Indiranagar, Bengaluru	None	9822200098
3	11	42	Female	B+	88 Koramangala, Bengaluru	Sulfa drugs	9822200097
4	12	56	Male	AB+	19 Jayanagar, Bengaluru	Aspirin	9822200096
5	13	24	Female	O-	7 Whitefield, Bengaluru	Peanuts	9822200095
\.


--
-- Data for Name: prescription_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.prescription_items (id, prescription_id, medicine_id, dose, frequency, duration, quantity) FROM stdin;
1	1	3	10mg	Once daily at night	30 days	30
2	1	13	75mg	Once daily after lunch	30 days	30
3	2	1	500mg	SOS / 3 times daily	5 days	15
4	2	5	10mg	Once daily at night	5 days	5
5	2	6	20mg	Before breakfast	5 days	5
6	3	18	Thin layer	Twice daily	14 days	1
7	3	5	10mg	Once daily	10 days	10
8	4	17	50mg	At onset of migraine	10 days	6
9	4	11	60000IU	Once weekly	4 weeks	4
\.


--
-- Data for Name: prescriptions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.prescriptions (id, appointment_id, doctor_id, patient_id, notes, created_at) FROM stdin;
1	1	1	1	Monitor BP daily, low-sodium diet, repeat lipid profile in 4 weeks.	2026-12-07 15:43:28.789933+00
2	2	5	2	Hydrate well and rest for 3 days. Follow up if fever persists.	2026-12-07 15:43:28.789933+00
3	3	2	3	Apply cream thinly twice daily; avoid direct sun exposure.	2026-12-07 15:43:28.789933+00
4	4	6	4	Maintain sleep hygiene and headache diary.	2026-12-07 15:43:28.789933+00
\.


--
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.reviews (id, doctor_id, patient_id, rating, comment, created_at) FROM stdin;
1	1	1	5	Very thorough explanation of my ECG and treatment plan.	2026-12-07 15:43:28.789933+00
2	1	2	5	Calm, punctual, and deeply knowledgeable cardiologist.	2026-12-07 15:43:28.789933+00
3	2	3	5	My skin cleared up within two weeks.	2026-12-07 15:43:28.789933+00
4	2	5	4	Helpful advice and minimal wait time.	2026-12-07 15:43:28.789933+00
5	3	5	5	Great with kids and answered every question patiently.	2026-12-07 15:43:28.789933+00
6	3	3	5	Clear immunization guidance.	2026-12-07 15:43:28.789933+00
7	4	4	4	Practical physiotherapy exercises alongside meds.	2026-12-07 15:43:28.789933+00
8	4	2	5	Accurate diagnosis for my knee pain.	2026-12-07 15:43:28.789933+00
9	5	2	5	Quick diagnosis and effective fever medication.	2026-12-07 15:43:28.789933+00
10	5	1	5	Warm, attentive primary care physician.	2026-12-07 15:43:28.789933+00
11	6	4	5	Finally got my chronic migraines under control.	2026-12-07 15:43:28.789933+00
12	6	1	5	Detailed neurological assessment.	2026-12-07 15:43:28.789933+00
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, role, name, email, password_hash, phone, is_active, created_at, updated_at) FROM stdin;
1	ADMIN	Admin Nishtha	admin@medicare.in	$2b$10$J36FobPP6RQldsvywILPvOZ9/EmzEweVTfQHXyG6JmWOdmwb8duHi	9800000001	t	2026-12-07 15:43:28.789933+00	2026-12-07 15:43:28.789933+00
2	PHARMACIST	Rohan Verma	pharma@medicare.in	$2b$10$frCzbJDRRZUnVocEhKhZW.8bwo0ZR4MPgpG6lN20s/Mi1jUgryHBS	9800000002	t	2026-12-07 15:43:28.789933+00	2026-12-07 15:43:28.789933+00
3	DOCTOR	Dr. Arjun Rao	dr.rao@medicare.in	$2b$10$5KIfJPDsiAwWGLIyUQ8OGOVj8nSypuKf74/pf/45rw7MmsRbB3oiu	9811100001	t	2026-12-07 15:43:28.789933+00	2026-12-07 15:43:28.789933+00
4	DOCTOR	Dr. Meera Iyer	dr.iyer@medicare.in	$2b$10$5KIfJPDsiAwWGLIyUQ8OGOVj8nSypuKf74/pf/45rw7MmsRbB3oiu	9811100002	t	2026-12-07 15:43:28.789933+00	2026-12-07 15:43:28.789933+00
5	DOCTOR	Dr. Kabir Sen	dr.sen@medicare.in	$2b$10$5KIfJPDsiAwWGLIyUQ8OGOVj8nSypuKf74/pf/45rw7MmsRbB3oiu	9811100003	t	2026-12-07 15:43:28.789933+00	2026-12-07 15:43:28.789933+00
6	DOCTOR	Dr. Vikram Joshi	dr.joshi@medicare.in	$2b$10$5KIfJPDsiAwWGLIyUQ8OGOVj8nSypuKf74/pf/45rw7MmsRbB3oiu	9811100004	t	2026-12-07 15:43:28.789933+00	2026-12-07 15:43:28.789933+00
7	DOCTOR	Dr. Ananya Nair	dr.nair@medicare.in	$2b$10$5KIfJPDsiAwWGLIyUQ8OGOVj8nSypuKf74/pf/45rw7MmsRbB3oiu	9811100005	t	2026-12-07 15:43:28.789933+00	2026-12-07 15:43:28.789933+00
8	DOCTOR	Dr. Siddharth Roy	dr.roy@medicare.in	$2b$10$5KIfJPDsiAwWGLIyUQ8OGOVj8nSypuKf74/pf/45rw7MmsRbB3oiu	9811100006	t	2026-12-07 15:43:28.789933+00	2026-12-07 15:43:28.789933+00
9	PATIENT	Priya Sharma	priya@medicare.in	$2b$10$8stLC8blt5Cp0f3QflZwdu/VDAX2KUQ6v.N4kPQQjaNj/LUSHZPGW	9822200001	t	2026-12-07 15:43:28.789933+00	2026-12-07 15:43:28.789933+00
10	PATIENT	Rahul Mehta	rahul@medicare.in	$2b$10$8stLC8blt5Cp0f3QflZwdu/VDAX2KUQ6v.N4kPQQjaNj/LUSHZPGW	9822200002	t	2026-12-07 15:43:28.789933+00	2026-12-07 15:43:28.789933+00
11	PATIENT	Sneha Patel	sneha@medicare.in	$2b$10$8stLC8blt5Cp0f3QflZwdu/VDAX2KUQ6v.N4kPQQjaNj/LUSHZPGW	9822200003	t	2026-12-07 15:43:28.789933+00	2026-12-07 15:43:28.789933+00
12	PATIENT	Amitabh Das	amitabh@medicare.in	$2b$10$8stLC8blt5Cp0f3QflZwdu/VDAX2KUQ6v.N4kPQQjaNj/LUSHZPGW	9822200004	t	2026-12-07 15:43:28.789933+00	2026-12-07 15:43:28.789933+00
13	PATIENT	Kavya Reddy	kavya@medicare.in	$2b$10$8stLC8blt5Cp0f3QflZwdu/VDAX2KUQ6v.N4kPQQjaNj/LUSHZPGW	9822200005	t	2026-12-07 15:43:28.789933+00	2026-12-07 15:43:28.789933+00
\.


--
-- Name: appointments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.appointments_id_seq', 15, true);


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

SELECT pg_catalog.setval('public.prescription_items_id_seq', 9, true);


--
-- Name: prescriptions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.prescriptions_id_seq', 4, true);


--
-- Name: reviews_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.reviews_id_seq', 12, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 13, true);


--
-- Name: appointments appointments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_pkey PRIMARY KEY (id);


--
-- Name: doctors doctors_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_pkey PRIMARY KEY (id);


--
-- Name: doctors doctors_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_user_id_key UNIQUE (user_id);


--
-- Name: lab_bookings lab_bookings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_bookings
    ADD CONSTRAINT lab_bookings_pkey PRIMARY KEY (id);


--
-- Name: lab_tests lab_tests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_tests
    ADD CONSTRAINT lab_tests_pkey PRIMARY KEY (id);


--
-- Name: medicines medicines_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medicines
    ADD CONSTRAINT medicines_pkey PRIMARY KEY (id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: patients patients_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_pkey PRIMARY KEY (id);


--
-- Name: patients patients_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_user_id_key UNIQUE (user_id);


--
-- Name: prescription_items prescription_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescription_items
    ADD CONSTRAINT prescription_items_pkey PRIMARY KEY (id);


--
-- Name: prescriptions prescriptions_appointment_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_appointment_id_key UNIQUE (appointment_id);


--
-- Name: prescriptions prescriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_pkey PRIMARY KEY (id);


--
-- Name: reviews reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: idx_appointments_doctor_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_appointments_doctor_date ON public.appointments USING btree (doctor_id, appointment_date);


--
-- Name: idx_appointments_unique_slot; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX idx_appointments_unique_slot ON public.appointments USING btree (doctor_id, appointment_date, slot_time) WHERE (status <> 'CANCELLED'::public.appointment_status);


--
-- Name: idx_doctors_specialization; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_doctors_specialization ON public.doctors USING btree (specialization);


--
-- Name: appointments appointments_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id) ON DELETE CASCADE;


--
-- Name: appointments appointments_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id) ON DELETE CASCADE;


--
-- Name: doctors doctors_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: lab_bookings lab_bookings_lab_test_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_bookings
    ADD CONSTRAINT lab_bookings_lab_test_id_fkey FOREIGN KEY (lab_test_id) REFERENCES public.lab_tests(id);


--
-- Name: lab_bookings lab_bookings_ordered_by_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_bookings
    ADD CONSTRAINT lab_bookings_ordered_by_doctor_id_fkey FOREIGN KEY (ordered_by_doctor_id) REFERENCES public.doctors(id);


--
-- Name: lab_bookings lab_bookings_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_bookings
    ADD CONSTRAINT lab_bookings_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: order_items order_items_medicine_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_medicine_id_fkey FOREIGN KEY (medicine_id) REFERENCES public.medicines(id);


--
-- Name: order_items order_items_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: orders orders_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: orders orders_prescription_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_prescription_id_fkey FOREIGN KEY (prescription_id) REFERENCES public.prescriptions(id);


--
-- Name: patients patients_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: prescription_items prescription_items_medicine_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescription_items
    ADD CONSTRAINT prescription_items_medicine_id_fkey FOREIGN KEY (medicine_id) REFERENCES public.medicines(id);


--
-- Name: prescription_items prescription_items_prescription_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescription_items
    ADD CONSTRAINT prescription_items_prescription_id_fkey FOREIGN KEY (prescription_id) REFERENCES public.prescriptions(id) ON DELETE CASCADE;


--
-- Name: prescriptions prescriptions_appointment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_appointment_id_fkey FOREIGN KEY (appointment_id) REFERENCES public.appointments(id) ON DELETE CASCADE;


--
-- Name: prescriptions prescriptions_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id);


--
-- Name: prescriptions prescriptions_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: reviews reviews_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id) ON DELETE CASCADE;


--
-- Name: reviews reviews_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict EylGcHqn1uKBI2o2Troxm1hUPqZw9fpo5lY7hLhPybovJ4mTLOdTZTILKP1xfjQ

