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
      reply: 'Clinical Safety Notice: I am a MediCare workflow assistant, not a licensed physician. I cannot diagnose symptoms, recommend treatments, or prescribe dosages. For urgent symptoms, please seek immediate emergency medical care or book a consultation.',
      provider,
      actions: user?.role === 'PATIENT' ? [{ label: 'Find a Doctor', type: 'navigate', to: '/patient/doctors' }] : []
    });
  }

  if (!user) {
    if (/which role|pick/.test(q)) {
      return res.json({
        reply: '**4 Isolated Portals:**\n• **Patient:** book slots, view/print Rx, order meds & lab tests.\n• **Doctor:** daily queue, e-Rx with allergy checks, lab orders.\n• **Pharmacist:** inventory restock, orders & lab sample progression.\n• **Admin:** hospital KPIs, 7-day & dept analytics, staff & records.',
        provider,
        actions: []
      });
    }
    if (/patient demo/.test(q)) {
      return res.json({ reply: 'Autofilled **Patient** demo (`priya@medicare.in` / `patient123`). Click **Sign In to Patient Portal →**.', provider, actions: [] });
    }
    if (/admin demo/.test(q)) {
      return res.json({ reply: 'Autofilled **Admin** demo (`admin@medicare.in` / `admin123`). Click **Sign In to Admin Portal →**.', provider, actions: [] });
    }
    if (/register|sign up|account|new/.test(q)) {
      return res.json({
        reply: 'Use the **Register** toggle to create a Patient account (`Name`, `10-digit Phone`, `Email`, `6+ char Password`). Doctor, Pharmacist, and Admin accounts are created by Admin.',
        provider,
        actions: [{ label: 'Open Register', type: 'navigate', to: '/register' }]
      });
    }
    if (/password/.test(q)) {
      return res.json({
        reply: 'Use **Show / Hide** next to the password input to verify your typing, or click any **One-Click Demo Account** card to autofill.',
        provider,
        actions: []
      });
    }
    return res.json({
      reply: 'Click any role card on the left panel (**Patient**, **Doctor**, **Admin**, or **Pharmacist**) to autofill verified demo credentials.',
      provider,
      actions: []
    });
  }

  if (user.role === 'PATIENT') {
    const pRes = await pool.query('SELECT id, allergies FROM patients WHERE user_id=$1', [user.id]);
    const pat = pRes.rows[0];
    const todayStr = toLocalDateStr(new Date());

    if (/lab|report|download/.test(q)) {
      const lb = await pool.query(
        "SELECT lb.id, lt.name FROM lab_bookings lb JOIN lab_tests lt ON lb.lab_test_id=lt.id WHERE lb.patient_id=$1 AND lb.status='REPORT_READY' ORDER BY lb.created_at DESC LIMIT 1",
        [pat?.id || -1]
      );
      const reply = lb.rows.length
        ? `Your **${lb.rows[0].name}** report (#${lb.rows[0].id}) is **Report Ready** for PDF download.`
        : 'You currently have no completed lab reports ready. Visit **Lab Tests** to track or book diagnostic tests.';
      return res.json({
        reply,
        provider,
        actions: [{ label: 'Open Lab Report', type: 'navigate', to: '/patient/labs', botEvent: { action: 'open_lab_report' } }]
      });
    }
    if (/rx|prescription|medicine|order|cart/.test(q)) {
      const rx = await pool.query('SELECT id FROM prescriptions WHERE patient_id=$1 ORDER BY id DESC LIMIT 1', [pat?.id || -1]);
      return res.json({
        reply: rx.rows.length
          ? `Your latest e-prescription is **#RX-${rx.rows[0].id}**${pat?.allergies ? ` (Allergy on file: **${pat.allergies}**)` : ''}. Open **Prescriptions** to add in-stock items to your atomic Pharmacy cart.`
          : 'No prescriptions found yet. Once a doctor signs an e-Rx, you can order medicines in one click.',
        provider,
        actions: [
          { label: 'Prescriptions', type: 'navigate', to: '/patient/prescriptions' },
          { label: 'Open Pharmacy', type: 'navigate', to: '/patient/pharmacy' }
        ]
      });
    }
    if (/appointment|next|visit|book|reschedule/.test(q)) {
      const nxt = await pool.query(
        "SELECT a.id, a.appointment_date::text AS dt, a.slot_time, du.name AS doc, d.specialization FROM appointments a JOIN doctors d ON a.doctor_id=d.id JOIN users du ON d.user_id=du.id WHERE a.patient_id=$1 AND a.status='CONFIRMED' AND a.appointment_date>=$2 ORDER BY a.appointment_date ASC, a.slot_time ASC LIMIT 1",
        [pat?.id || -1, todayStr]
      );
      const reply = nxt.rows.length
        ? `Your next confirmed visit is **#${nxt.rows[0].id}** with **${nxt.rows[0].doc}** (${nxt.rows[0].specialization}) on \`${nxt.rows[0].dt}\` at \`${nxt.rows[0].slot_time}\`. You can reschedule or cancel from **My Appointments**.`
        : 'You have no upcoming confirmed appointments. Open **Find Doctors** to search by specialization or symptom and pick a live slot.';
      return res.json({
        reply,
        provider,
        actions: [
          { label: 'Find Doctors', type: 'navigate', to: '/patient/doctors' },
          { label: 'My Appointments', type: 'navigate', to: '/patient/appointments' }
        ]
      });
    }
    return res.json({
      reply: `Hi **${user.name}**! I can help you book a doctor, reschedule visits, order from prescriptions, or open lab reports.`,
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
    const qRows = await pool.query(
      "SELECT a.id, a.slot_time, a.status, pu.name AS patient_name, p.allergies FROM appointments a JOIN patients p ON a.patient_id=p.id JOIN users pu ON p.user_id=pu.id WHERE a.doctor_id=$1 AND a.appointment_date=$2 AND a.status <> 'CANCELLED' ORDER BY a.slot_time ASC",
      [did, todayStr]
    );
    if (/allergy|priya/.test(q)) {
      const flagged = qRows.rows.filter((r) => r.allergies && r.allergies.toLowerCase() !== 'none');
      const priyaRes = await pool.query("SELECT u.name, p.allergies FROM patients p JOIN users u ON p.user_id=u.id WHERE u.name ILIKE '%Priya%' LIMIT 1");
      const info = priyaRes.rows[0];
      const msg = info
        ? `⚠ **Clinical Allergy Alert:** **${info.name}** has recorded allergy: **${info.allergies || 'None'}**. Today's queue has ${flagged.length} patient(s) with allergy flags.`
        : `Today's queue has ${flagged.length} patient(s) with recorded allergies.`;
      return res.json({ reply: msg, provider, actions: [{ label: "Open Today's Queue", type: 'navigate', to: '/doctor/queue' }] });
    }
    if (/write|prescription|rx/.test(q)) {
      return res.json({
        reply: "Opening **Write Prescription** in Today's Queue (allergy banner + master formulary chips ready).",
        provider,
        actions: [{ label: 'Write Rx Now', type: 'navigate', to: '/doctor/queue', botEvent: { action: 'open_write_rx' } }]
      });
    }
    if (/lab/.test(q)) {
      return res.json({
        reply: 'Opening diagnostic **Order Lab** workflow in Today’s Queue.',
        provider,
        actions: [{ label: 'Order Lab Now', type: 'navigate', to: '/doctor/queue', botEvent: { action: 'open_order_lab' } }]
      });
    }
    const pending = qRows.rows.filter((r) => r.status === 'CONFIRMED').length;
    return res.json({
      reply: `You have **${qRows.rows.length}** active visit(s) today (**${pending}** waiting). Click below to manage **Today's Queue**.`,
      provider,
      actions: [
        { label: "Open Today's Queue", type: 'navigate', to: '/doctor/queue' },
        { label: 'Prescriptions', type: 'navigate', to: '/doctor/prescriptions' }
      ]
    });
  }

  if (user.role === 'PHARMACIST') {
    const [lowRes, pendRes] = await Promise.all([
      pool.query("SELECT name, stock, expiry_date::text AS exp FROM medicines WHERE is_active=TRUE AND (stock < 10 OR expiry_date < CURRENT_DATE) ORDER BY stock ASC LIMIT 6"),
      pool.query("SELECT COUNT(*)::int AS c FROM orders WHERE status='PENDING'")
    ]);
    const lowNames = lowRes.rows.map((m) => `**${m.name}** (${m.stock} left)`).join(', ') || 'none';
    if (/export|csv/.test(q)) {
      return res.json({
        reply: 'Triggering instant **Medicines Inventory CSV** export.',
        provider,
        actions: [{ label: 'Export Inventory CSV', type: 'navigate', to: '/pharmacist/medicines', botEvent: { action: 'export_inventory_csv' } }]
      });
    }
    return res.json({
      reply: `There are **${pendRes.rows[0].c}** pending order(s). Low-stock / expired alerts: ${lowNames}.`,
      provider,
      actions: [
        { label: 'Low Stock & Expired', type: 'navigate', to: '/pharmacist/medicines', botEvent: { action: 'filter_out_expired' } },
        { label: 'Pending Orders', type: 'navigate', to: '/pharmacist/orders' },
        { label: 'Lab Bookings', type: 'navigate', to: '/pharmacist/labs' }
      ]
    });
  }

  if (user.role === 'ADMIN') {
    const [patRes, docRes, apptRes, zeroRes, deptRes] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS c FROM patients'),
      pool.query('SELECT COUNT(*)::int AS c FROM doctors'),
      pool.query("SELECT appointment_date::text AS dt, COUNT(*)::int AS c FROM appointments WHERE appointment_date >= CURRENT_DATE - INTERVAL '6 days' GROUP BY appointment_date ORDER BY c DESC LIMIT 1"),
      pool.query('SELECT COUNT(*)::int AS c FROM medicines WHERE is_active=TRUE AND stock = 0'),
      pool.query('SELECT d.specialization AS name, COUNT(DISTINCT a.patient_id)::int AS value FROM doctors d LEFT JOIN appointments a ON d.id=a.doctor_id GROUP BY d.specialization ORDER BY value DESC LIMIT 2')
    ]);
    const peak = apptRes.rows[0] ? `\`${apptRes.rows[0].dt}\` (${apptRes.rows[0].c} visits)` : 'today';
    const topDepts = deptRes.rows.map((d) => `**${d.name}** (${d.value})`).join(' & ');
    if (/doctor|onboard/.test(q)) {
      return res.json({
        reply: 'Opening **Doctors & Staff** and launching the **Add New Doctor** modal.',
        provider,
        actions: [{ label: 'Add Doctor', type: 'navigate', to: '/admin/doctors', botEvent: { action: 'open_add_doctor' } }]
      });
    }
    return res.json({
      reply: `Hospital summary: **${patRes.rows[0].c}** patients, **${docRes.rows[0].c}** doctors. 7-day OPD peak: ${peak}; top departments: ${topDepts}; zero-stock alerts: **${zeroRes.rows[0].c}**.`,
      provider,
      actions: [
        { label: 'Export Overview CSV', type: 'export_csv' },
        { label: 'Doctors & Staff', type: 'navigate', to: '/admin/doctors' },
        { label: 'Zero-Stock Alerts', type: 'navigate', to: '/admin/medicines', botEvent: { action: 'filter_out_expired' } }
      ]
    });
  }

  return res.json({ reply: 'How can I assist with your MediCare workflow today?', provider, actions: [] });
}));

export default router;
