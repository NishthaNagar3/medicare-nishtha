import express from 'express';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';
import { asyncHandler } from '../utils/errors.js';
import { toLocalDateStr } from '../utils/slots.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'medicare_dev_secret_2026_key';

async function resolveOptionalUser(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  try {
    const payload = jwt.verify(header.slice(7), JWT_SECRET);
    const { rows } = await pool.query('SELECT id, role, name, email, is_active FROM users WHERE id=$1', [payload.id]);
    if (!rows.length || !rows[0].is_active) return null;
    return rows[0];
  } catch {
    return null;
  }
}

router.post('/ai/chat', asyncHandler(async (req, res) => {
  const message = String(req.body?.message || '').trim();
  const q = message.toLowerCase();
  const user = await resolveOptionalUser(req);
  const provider = 'deterministic-copilot';

  if (!message) {
    return res.json({ reply: 'Ask me about appointments, prescriptions, lab tests, or pharmacy workflows.', provider, actions: [] });
  }

  if (/\b(diagnos|prescribe|what medicine should|dosage for|heart attack|emergency|bleeding|suicid)\b/.test(q)) {
    return res.json({
      reply: 'Clinical Safety Notice: I am a MediCare workflow assistant, not a licensed physician. I cannot diagnose symptoms, recommend treatments, or prescribe dosages. For urgent symptoms, please seek immediate emergency medical care or book a consultation with a doctor.',
      provider,
      actions: user?.role === 'PATIENT' ? [{ label: 'Find a Doctor', type: 'navigate', to: '/patient/doctors' }] : []
    });
  }

  if (!user) {
    if (/register|sign up|account|new/.test(q)) {
      return res.json({
        reply: 'Patients can self-register using the Register toggle (Name, 10-digit phone, email, and 6+ char password). Doctor, Pharmacist, and Admin accounts are provisioned by an Admin.',
        provider,
        actions: [{ label: 'Open Register', type: 'navigate', to: '/register' }]
      });
    }
    return res.json({
      reply: 'Click any role card on the left panel (Patient, Doctor, Admin, or Pharmacist) to autofill verified demo credentials and sign in to that portal.',
      provider,
      actions: []
    });
  }

  if (user.role === 'PATIENT') {
    const pRes = await pool.query('SELECT id, allergies FROM patients WHERE user_id=$1', [user.id]);
    const pat = pRes.rows[0];
    const todayStr = toLocalDateStr(new Date());

    if (/appointment|next|visit|book/.test(q)) {
      const nxt = await pool.query(
        "SELECT a.id, a.appointment_date::text AS dt, a.slot_time, du.name AS doc, d.specialization FROM appointments a JOIN doctors d ON a.doctor_id=d.id JOIN users du ON d.user_id=du.id WHERE a.patient_id=$1 AND a.status='CONFIRMED' AND a.appointment_date>=$2 ORDER BY a.appointment_date ASC, a.slot_time ASC LIMIT 1",
        [pat?.id || -1, todayStr]
      );
      const reply = nxt.rows.length
        ? `Your next confirmed visit is #${nxt.rows[0].id} with ${nxt.rows[0].doc} (${nxt.rows[0].specialization}) on ${nxt.rows[0].dt} at ${nxt.rows[0].slot_time}.`
        : 'You have no upcoming confirmed appointments. You can search doctors by name, specialization, or symptom to book a slot.';
      return res.json({
        reply,
        provider,
        actions: [
          { label: 'My Appointments', type: 'navigate', to: '/patient/appointments' },
          { label: 'Find Doctors', type: 'navigate', to: '/patient/doctors' }
        ]
      });
    }
    if (/rx|prescription|medicine|order|cart/.test(q)) {
      const rx = await pool.query('SELECT COUNT(*)::int AS c FROM prescriptions WHERE patient_id=$1', [pat?.id || -1]);
      return res.json({
        reply: `You have ${rx.rows[0].c} prescription(s) on file${pat?.allergies ? ` (recorded allergy: ${pat.allergies})` : ''}. You can view/print them or order in-stock medicines from Pharmacy.`,
        provider,
        actions: [
          { label: 'My Prescriptions', type: 'navigate', to: '/patient/prescriptions' },
          { label: 'Open Pharmacy', type: 'navigate', to: '/patient/pharmacy' }
        ]
      });
    }
    if (/lab|report|test/.test(q)) {
      const lb = await pool.query("SELECT COUNT(*)::int AS c FROM lab_bookings WHERE patient_id=$1 AND status='REPORT_READY'", [pat?.id || -1]);
      return res.json({
        reply: `You have ${lb.rows[0].c} lab report(s) ready for PDF download.`,
        provider,
        actions: [{ label: 'Lab Tests & Reports', type: 'navigate', to: '/patient/labs' }]
      });
    }
    return res.json({
      reply: `Hi ${user.name}! I can help you find doctors, check your upcoming visits, locate prescriptions, or track lab reports.`,
      provider,
      actions: [
        { label: 'Find Doctors', type: 'navigate', to: '/patient/doctors' },
        { label: 'My Appointments', type: 'navigate', to: '/patient/appointments' }
      ]
    });
  }

  if (user.role === 'DOCTOR') {
    const dRes = await pool.query('SELECT id FROM doctors WHERE user_id=$1', [user.id]);
    const did = dRes.rows[0]?.id || -1;
    const todayStr = toLocalDateStr(new Date());
    const qRes = await pool.query(
      "SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE status='CONFIRMED')::int AS pending FROM appointments WHERE doctor_id=$1 AND appointment_date=$2 AND status <> 'CANCELLED'",
      [did, todayStr]
    );
    return res.json({
      reply: `Today you have ${qRes.rows[0].total} active appointment(s) (${qRes.rows[0].pending} waiting). Open Today's Queue to mark visits Complete/No-show, write e-prescriptions (with patient allergy alerts), or order lab tests.`,
      provider,
      actions: [
        { label: "Open Today's Queue", type: 'navigate', to: '/doctor/queue' },
        { label: 'Prescriptions', type: 'navigate', to: '/doctor/prescriptions' },
        { label: 'Lab Orders', type: 'navigate', to: '/doctor/labs' }
      ]
    });
  }

  if (user.role === 'PHARMACIST') {
    const [lowRes, pendRes] = await Promise.all([
      pool.query("SELECT name, stock FROM medicines WHERE is_active=TRUE AND stock < 10 ORDER BY stock ASC LIMIT 5"),
      pool.query("SELECT COUNT(*)::int AS c FROM orders WHERE status='PENDING'")
    ]);
    const lowNames = lowRes.rows.map((m) => `${m.name} (${m.stock})`).join(', ') || 'none';
    return res.json({
      reply: `There are ${pendRes.rows[0].c} pending pharmacy order(s). Low/out-of-stock alerts: ${lowNames}.`,
      provider,
      actions: [
        { label: 'Inventory & Restock', type: 'navigate', to: '/pharmacist/medicines' },
        { label: 'Pending Orders', type: 'navigate', to: '/pharmacist/orders' },
        { label: 'Lab Bookings', type: 'navigate', to: '/pharmacist/labs' }
      ]
    });
  }

  if (user.role === 'ADMIN') {
    const [patRes, docRes, apptRes, lowRes] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS c FROM patients'),
      pool.query('SELECT COUNT(*)::int AS c FROM doctors'),
      pool.query("SELECT COUNT(*)::int AS c FROM appointments WHERE appointment_date=$1 AND status <> 'CANCELLED'", [toLocalDateStr(new Date())]),
      pool.query('SELECT COUNT(*)::int AS c FROM medicines WHERE is_active=TRUE AND stock < 10')
    ]);
    return res.json({
      reply: `Hospital snapshot: ${patRes.rows[0].c} patients, ${docRes.rows[0].c} doctors, ${apptRes.rows[0].c} active appointments today, and ${lowRes.rows[0].c} low-stock medicine alert(s).`,
      provider,
      actions: [
        { label: 'Export Appointments CSV', type: 'export_csv' },
        { label: 'Doctors & Staff', type: 'navigate', to: '/admin/doctors' },
        { label: 'Patients Directory', type: 'navigate', to: '/admin/patients' }
      ]
    });
  }

  return res.json({ reply: 'How can I assist with your MediCare workflow today?', provider, actions: [] });
}));

export default router;
