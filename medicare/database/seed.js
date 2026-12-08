import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(__dirname, '../backend/package.json'));
const bcrypt = require('bcrypt');
const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../backend/.env') });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/medicare'
});

const dateOffset = (days, avoidSunday = false) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  if (avoidSunday && d.getDay() === 0) {
    d.setDate(d.getDate() + (days < 0 ? -1 : 1));
  }
  return d.toISOString().slice(0, 10);
};

async function run() {
  const client = await pool.connect();
  try {
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await client.query(schema);
    await client.query('BEGIN');

    const [adminHash, docHash, patHash, pharmaHash] = await Promise.all([
      bcrypt.hash('admin123', 10),
      bcrypt.hash('doctor123', 10),
      bcrypt.hash('patient123', 10),
      bcrypt.hash('pharma123', 10)
    ]);

    const insertUser = async (role, name, email, hash, phone) => {
      const r = await client.query(
        'INSERT INTO users(role,name,email,password_hash,phone) VALUES($1,$2,$3,$4,$5) RETURNING id',
        [role, name, email, hash, phone]
      );
      return r.rows[0].id;
    };

    await insertUser('ADMIN', 'Admin Nishtha', 'admin@medicare.in', adminHash, '9800000001');
    await insertUser('PHARMACIST', 'Rohan Verma', 'pharma@medicare.in', pharmaHash, '9800000002');

    const doctorDefs = [
      ['Dr. Arjun Rao', 'dr.rao@medicare.in', '9811100001', 'Cardiology', 'MD, DM (Cardiology)', 14, 1200, 4.9, 'Senior interventional cardiologist specializing in preventive heart care.', { start: '09:00', end: '17:00', slot_minutes: 30 }, 'Sunday'],
      ['Dr. Meera Iyer', 'dr.iyer@medicare.in', '9811100002', 'Dermatology', 'MBBS, MD (Dermatology)', 9, 800, 4.7, 'Clinical dermatologist focused on acne, eczema, and skin allergies.', { start: '10:00', end: '18:00', slot_minutes: 30 }, 'Sunday'],
      ['Dr. Kabir Sen', 'dr.sen@medicare.in', '9811100003', 'Pediatrics', 'MBBS, MD (Pediatrics)', 11, 700, 4.8, 'Child health specialist covering immunization and pediatric nutrition.', { start: '09:00', end: '16:00', slot_minutes: 30 }, 'Sunday'],
      ['Dr. Vikram Joshi', 'dr.joshi@medicare.in', '9811100004', 'Orthopedics', 'MS (Orthopedics)', 16, 1000, 4.6, 'Joint replacement, sports injury, and spine rehabilitation specialist.', { start: '09:30', end: '17:30', slot_minutes: 30 }, 'Sunday'],
      ['Dr. Ananya Nair', 'dr.nair@medicare.in', '9811100005', 'General Physician', 'MBBS, MD (Internal Medicine)', 8, 500, 4.8, 'Primary care physician for fever, infections, diabetes, and hypertension.', { start: '08:00', end: '18:00', slot_minutes: 30 }, 'Sunday'],
      ['Dr. Siddharth Roy', 'dr.roy@medicare.in', '9811100006', 'Neurology', 'DM (Neurology)', 12, 1300, 4.9, 'Migraine, epilepsy, stroke recovery, and neuromuscular disorders expert.', { start: '10:00', end: '17:00', slot_minutes: 30 }, 'Sunday']
    ];

    const doctorIds = [];
    for (const d of doctorDefs) {
      const uid = await insertUser('DOCTOR', d[0], d[1], docHash, d[2]);
      const r = await client.query(
        'INSERT INTO doctors(user_id,specialization,qualifications,experience_years,consultation_fee,rating,bio,timings,weekly_off) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id',
        [uid, d[3], d[4], d[5], d[6], d[7], d[8], JSON.stringify(d[9]), d[10]]
      );
      doctorIds.push(r.rows[0].id);
    }

    const patientDefs = [
      ['Priya Sharma', 'priya@medicare.in', '9822200001', 29, 'Female', 'O+', '12 MG Road, Bengaluru', 'Penicillin', '9822200099'],
      ['Rahul Mehta', 'rahul@medicare.in', '9822200002', 35, 'Male', 'A+', '44 Indiranagar, Bengaluru', 'None', '9822200098'],
      ['Sneha Patel', 'sneha@medicare.in', '9822200003', 42, 'Female', 'B+', '88 Koramangala, Bengaluru', 'Sulfa drugs', '9822200097'],
      ['Amitabh Das', 'amitabh@medicare.in', '9822200004', 56, 'Male', 'AB+', '19 Jayanagar, Bengaluru', 'Aspirin', '9822200096'],
      ['Kavya Reddy', 'kavya@medicare.in', '9822200005', 24, 'Female', 'O-', '7 Whitefield, Bengaluru', 'Peanuts', '9822200095']
    ];

    const patientIds = [];
    for (const p of patientDefs) {
      const uid = await insertUser('PATIENT', p[0], p[1], patHash, p[2]);
      const r = await client.query(
        'INSERT INTO patients(user_id,age,gender,blood_group,address,allergies,emergency_contact) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id',
        [uid, p[3], p[4], p[5], p[6], p[7], p[8]]
      );
      patientIds.push(r.rows[0].id);
    }

    const medDefs = [
      ['Paracetamol 500mg', 'Analgesic', 'Fever and mild pain relief', 25, 120, 365],
      ['Amoxicillin 500mg', 'Antibiotic', 'Broad-spectrum bacterial infection treatment', 85, 60, 300],
      ['Atorvastatin 10mg', 'Cardiovascular', 'Cholesterol lowering statin', 140, 45, 400],
      ['Metformin 500mg', 'Diabetes', 'Blood glucose control', 60, 90, 420],
      ['Cetirizine 10mg', 'Antihistamine', 'Allergy and cold relief', 35, 80, 350],
      ['Omeprazole 20mg', 'Gastro', 'Acid reflux and ulcer relief', 55, 70, 320],
      ['Azithromycin 500mg', 'Antibiotic', 'Respiratory and throat infections', 110, 5, 240],
      ['Ibuprofen 400mg', 'NSAID', 'Anti-inflammatory pain reliever', 40, 0, 280],
      ['Expired Cough Syrup', 'Respiratory', 'Legacy cough suppressant batch', 65, 15, -30],
      ['Losartan 50mg', 'Cardiovascular', 'Blood pressure management', 120, 55, 380],
      ['Vitamin D3 60000IU', 'Supplement', 'Weekly vitamin D supplement', 95, 40, 500],
      ['Montelukast 10mg', 'Respiratory', 'Asthma and allergic rhinitis control', 130, 35, 310],
      ['Clopidogrel 75mg', 'Cardiovascular', 'Antiplatelet heart protection', 150, 50, 360],
      ['Pantoprazole 40mg', 'Gastro', 'Gastric acid inhibitor', 75, 65, 330],
      ['Calcium + D3 Tablets', 'Supplement', 'Bone health supplement', 160, 48, 450],
      ['Ciprofloxacin 500mg', 'Antibiotic', 'Urinary and GI bacterial infections', 90, 30, 290],
      ['Sumatriptan 50mg', 'Neurology', 'Acute migraine relief', 210, 22, 340],
      ['Hydrocortisone Cream 1%', 'Dermatology', 'Topical skin inflammation cream', 80, 28, 270]
    ];

    const medIds = [];
    for (const m of medDefs) {
      const r = await client.query(
        'INSERT INTO medicines(name,category,description,price,stock,expiry_date) VALUES($1,$2,$3,$4,$5,$6) RETURNING id',
        [m[0], m[1], m[2], m[3], m[4], dateOffset(m[5])]
      );
      medIds.push({ id: r.rows[0].id, price: m[3] });
    }

    const apptDefs = [
      [patientIds[0], doctorIds[0], dateOffset(-5, true), '10:00', 'Chest tightness checkup', 'COMPLETED'],
      [patientIds[1], doctorIds[4], dateOffset(-4, true), '09:00', 'High fever and fatigue', 'COMPLETED'],
      [patientIds[2], doctorIds[1], dateOffset(-3, true), '11:00', 'Persistent skin rash', 'COMPLETED'],
      [patientIds[3], doctorIds[5], dateOffset(-2, true), '10:30', 'Frequent migraines', 'COMPLETED'],
      [patientIds[4], doctorIds[2], dateOffset(-1, true), '14:00', 'Pediatric wellness consult', 'COMPLETED'],
      [patientIds[0], doctorIds[4], dateOffset(-1, true), '15:00', 'Seasonal cold', 'CANCELLED'],
      [patientIds[1], doctorIds[3], dateOffset(-6, true), '10:00', 'Knee pain after run', 'NO_SHOW'],
      [patientIds[0], doctorIds[0], dateOffset(0, true), '11:30', 'ECG follow-up', 'CONFIRMED'],
      [patientIds[1], doctorIds[0], dateOffset(0, true), '12:00', 'Blood pressure review', 'CONFIRMED'],
      [patientIds[2], doctorIds[4], dateOffset(0, true), '10:30', 'Viral fever symptoms', 'CONFIRMED'],
      [patientIds[3], doctorIds[3], dateOffset(0, true), '15:00', 'Shoulder stiffness', 'CONFIRMED'],
      [patientIds[4], doctorIds[1], dateOffset(1, true), '11:30', 'Acne treatment plan', 'CONFIRMED'],
      [patientIds[0], doctorIds[5], dateOffset(2, true), '14:00', 'Headache evaluation', 'CONFIRMED'],
      [patientIds[2], doctorIds[2], dateOffset(3, true), '10:00', 'Child vaccination schedule', 'CONFIRMED'],
      [patientIds[3], doctorIds[0], dateOffset(4, true), '16:00', 'Routine cardiac screening', 'CONFIRMED']
    ];

    const apptIds = [];
    for (const a of apptDefs) {
      const r = await client.query(
        'INSERT INTO appointments(patient_id,doctor_id,appointment_date,slot_time,reason,status) VALUES($1,$2,$3,$4,$5,$6) RETURNING id',
        a
      );
      apptIds.push(r.rows[0].id);
    }

    const rxDefs = [
      {
        appt: apptIds[0], doc: doctorIds[0], pat: patientIds[0],
        notes: 'Monitor BP daily, low-sodium diet, repeat lipid profile in 4 weeks.',
        items: [[medIds[2].id, '10mg', 'Once daily at night', '30 days', 30], [medIds[12].id, '75mg', 'Once daily after lunch', '30 days', 30]]
      },
      {
        appt: apptIds[1], doc: doctorIds[4], pat: patientIds[1],
        notes: 'Hydrate well and rest for 3 days. Follow up if fever persists.',
        items: [[medIds[0].id, '500mg', 'SOS / 3 times daily', '5 days', 15], [medIds[4].id, '10mg', 'Once daily at night', '5 days', 5], [medIds[5].id, '20mg', 'Before breakfast', '5 days', 5]]
      },
      {
        appt: apptIds[2], doc: doctorIds[1], pat: patientIds[2],
        notes: 'Apply cream thinly twice daily; avoid direct sun exposure.',
        items: [[medIds[17].id, 'Thin layer', 'Twice daily', '14 days', 1], [medIds[4].id, '10mg', 'Once daily', '10 days', 10]]
      },
      {
        appt: apptIds[3], doc: doctorIds[5], pat: patientIds[3],
        notes: 'Maintain sleep hygiene and headache diary.',
        items: [[medIds[16].id, '50mg', 'At onset of migraine', '10 days', 6], [medIds[10].id, '60000IU', 'Once weekly', '4 weeks', 4]]
      }
    ];

    const rxIds = [];
    for (const rx of rxDefs) {
      const r = await client.query(
        'INSERT INTO prescriptions(appointment_id,doctor_id,patient_id,notes) VALUES($1,$2,$3,$4) RETURNING id',
        [rx.appt, rx.doc, rx.pat, rx.notes]
      );
      const rxId = r.rows[0].id;
      rxIds.push(rxId);
      for (const it of rx.items) {
        await client.query(
          'INSERT INTO prescription_items(prescription_id,medicine_id,dose,frequency,duration,quantity) VALUES($1,$2,$3,$4,$5,$6)',
          [rxId, ...it]
        );
      }
    }

    const order1 = await client.query(
      "INSERT INTO orders(patient_id,prescription_id,total_amount,status,created_at) VALUES($1,$2,$3,'DELIVERED',NOW()-INTERVAL '4 days') RETURNING id",
      [patientIds[0], rxIds[0], medIds[2].price * 2 + medIds[12].price]
    );
    await client.query('INSERT INTO order_items(order_id,medicine_id,qty,price) VALUES($1,$2,2,$3),($1,$4,1,$5)', [order1.rows[0].id, medIds[2].id, medIds[2].price, medIds[12].id, medIds[12].price]);

    const order2 = await client.query(
      "INSERT INTO orders(patient_id,prescription_id,total_amount,status,created_at) VALUES($1,$2,$3,'PENDING',NOW()-INTERVAL '1 day') RETURNING id",
      [patientIds[1], rxIds[1], medIds[0].price * 2 + medIds[4].price]
    );
    await client.query('INSERT INTO order_items(order_id,medicine_id,qty,price) VALUES($1,$2,2,$3),($1,$4,1,$5)', [order2.rows[0].id, medIds[0].id, medIds[0].price, medIds[4].id, medIds[4].price]);

    const labDefs = [
      ['Complete Blood Count (CBC)', 'Evaluates red/white blood cells and platelets', 450, 12],
      ['Lipid Profile', 'Cholesterol, HDL, LDL, and triglycerides panel', 750, 24],
      ['HbA1c (Glycated Hemoglobin)', '3-month average blood sugar control test', 600, 24],
      ['Thyroid Function Test (TFT)', 'TSH, T3, and T4 hormone levels', 850, 24],
      ['Liver Function Test (LFT)', 'Enzymes, bilirubin, and protein markers', 700, 24],
      ['Vitamin D (25-OH)', 'Measures serum vitamin D deficiency', 1100, 36],
      ['ECG (12-Lead)', 'Resting cardiac electrical activity scan', 500, 4]
    ];
    const labIds = [];
    for (const l of labDefs) {
      const r = await client.query('INSERT INTO lab_tests(name,description,price,turnaround_hours) VALUES($1,$2,$3,$4) RETURNING id', l);
      labIds.push(r.rows[0].id);
    }

    await client.query(
      "INSERT INTO lab_bookings(patient_id,lab_test_id,booking_date,status,report_url,ordered_by_doctor_id) VALUES($1,$2,$3,'REPORT_READY','/api/lab-bookings/1/report',$4),($5,$6,$7,'SAMPLE_COLLECTED',NULL,NULL),($1,$8,$9,'BOOKED',NULL,$4)",
      [patientIds[0], labIds[1], dateOffset(-3), doctorIds[0], patientIds[1], labIds[0], dateOffset(0), labIds[6], dateOffset(1)]
    );

    const reviews = [
      [doctorIds[0], patientIds[0], 5, 'Very thorough explanation of my ECG and treatment plan.'],
      [doctorIds[0], patientIds[1], 5, 'Calm, punctual, and deeply knowledgeable cardiologist.'],
      [doctorIds[1], patientIds[2], 5, 'My skin cleared up within two weeks.'],
      [doctorIds[1], patientIds[4], 4, 'Helpful advice and minimal wait time.'],
      [doctorIds[2], patientIds[4], 5, 'Great with kids and answered every question patiently.'],
      [doctorIds[2], patientIds[2], 5, 'Clear immunization guidance.'],
      [doctorIds[3], patientIds[3], 4, 'Practical physiotherapy exercises alongside meds.'],
      [doctorIds[3], patientIds[1], 5, 'Accurate diagnosis for my knee pain.'],
      [doctorIds[4], patientIds[1], 5, 'Quick diagnosis and effective fever medication.'],
      [doctorIds[4], patientIds[0], 5, 'Warm, attentive primary care physician.'],
      [doctorIds[5], patientIds[3], 5, 'Finally got my chronic migraines under control.'],
      [doctorIds[5], patientIds[0], 5, 'Detailed neurological assessment.']
    ];
    for (const rv of reviews) {
      await client.query('INSERT INTO reviews(doctor_id,patient_id,rating,comment) VALUES($1,$2,$3,$4)', rv);
    }

    await client.query('COMMIT');
    console.log('Seed completed successfully');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

run();
