import express from 'express';
import bcrypt from 'bcrypt';
import { pool } from '../db.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { authenticate, signToken } from '../middleware/auth.js';

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\d{10}$/;

router.post('/auth/register', asyncHandler(async (req, res) => {
  const { name, email, password, phone, age, gender, blood_group, address, allergies, emergency_contact } = req.body;
  if (!name || !String(name).trim()) throw new AppError('Name is required', 400);
  if (!email || !EMAIL_RE.test(email)) throw new AppError('Valid email is required', 400);
  if (!password || String(password).length < 6) throw new AppError('Password must be at least 6 characters', 400);
  if (!phone || !PHONE_RE.test(String(phone))) throw new AppError('Phone must be 10 digits', 400);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const existing = await client.query('SELECT id FROM users WHERE LOWER(email)=LOWER($1)', [email.trim()]);
    if (existing.rows.length) throw new AppError('Email already registered', 409);

    const hash = await bcrypt.hash(password, 10);
    const uRes = await client.query(
      "INSERT INTO users(role,name,email,password_hash,phone) VALUES('PATIENT',$1,$2,$3,$4) RETURNING id,role,name,email,phone,is_active,created_at",
      [name.trim(), email.trim().toLowerCase(), hash, String(phone)]
    );
    const user = uRes.rows[0];
    const pRes = await client.query(
      'INSERT INTO patients(user_id,age,gender,blood_group,address,allergies,emergency_contact) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id',
      [user.id, age || null, gender || null, blood_group || null, address || null, allergies || null, emergency_contact || null]
    );
    await client.query('COMMIT');
    const token = signToken(user);
    res.status(201).json({ token, user: { ...user, patient_id: pRes.rows[0].id } });
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}));

router.post('/auth/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError('Email and password are required', 400);
  const { rows } = await pool.query('SELECT * FROM users WHERE LOWER(email)=LOWER($1)', [email.trim()]);
  if (!rows.length) throw new AppError('Invalid email or password', 401);
  const user = rows[0];
  if (!user.is_active) throw new AppError('Account is deactivated', 403);
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) throw new AppError('Invalid email or password', 401);

  let profileId = null;
  if (user.role === 'PATIENT') {
    const p = await pool.query('SELECT id FROM patients WHERE user_id=$1', [user.id]);
    profileId = p.rows[0]?.id || null;
  } else if (user.role === 'DOCTOR') {
    const d = await pool.query('SELECT id FROM doctors WHERE user_id=$1', [user.id]);
    profileId = d.rows[0]?.id || null;
  }
  const token = signToken(user);
  res.json({
    token,
    user: { id: user.id, role: user.role, name: user.name, email: user.email, phone: user.phone, profile_id: profileId }
  });
}));

router.get('/me', authenticate, asyncHandler(async (req, res) => {
  const { rows } = await pool.query('SELECT id,role,name,email,phone,is_active,created_at FROM users WHERE id=$1', [req.user.id]);
  const user = rows[0];
  let profile = null;
  if (user.role === 'PATIENT') {
    const p = await pool.query('SELECT * FROM patients WHERE user_id=$1', [user.id]);
    profile = p.rows[0] || null;
  } else if (user.role === 'DOCTOR') {
    const d = await pool.query('SELECT * FROM doctors WHERE user_id=$1', [user.id]);
    profile = d.rows[0] || null;
  }
  res.json({ ...user, profile });
}));

router.put('/me', authenticate, asyncHandler(async (req, res) => {
  const { name, phone, age, gender, blood_group, address, allergies, emergency_contact, bio, timings, weekly_off, is_available, consultation_fee, specialization } = req.body;
  if (phone && !PHONE_RE.test(String(phone))) throw new AppError('Phone must be 10 digits', 400);
  if (consultation_fee !== undefined && Number(consultation_fee) < 0) throw new AppError('Consultation fee must be non-negative', 400);

  await pool.query(
    'UPDATE users SET name=COALESCE($1,name), phone=COALESCE($2,phone), updated_at=NOW() WHERE id=$3',
    [name?.trim() || null, phone || null, req.user.id]
  );

  if (req.user.role === 'PATIENT') {
    await pool.query(
      'UPDATE patients SET age=COALESCE($1,age), gender=COALESCE($2,gender), blood_group=COALESCE($3,blood_group), address=COALESCE($4,address), allergies=COALESCE($5,allergies), emergency_contact=COALESCE($6,emergency_contact) WHERE user_id=$7',
      [age ?? null, gender ?? null, blood_group ?? null, address ?? null, allergies ?? null, emergency_contact ?? null, req.user.id]
    );
  } else if (req.user.role === 'DOCTOR') {
    await pool.query(
      'UPDATE doctors SET bio=COALESCE($1,bio), timings=COALESCE($2,timings), weekly_off=COALESCE($3,weekly_off), is_available=COALESCE($4,is_available), consultation_fee=COALESCE($5,consultation_fee), specialization=COALESCE($6,specialization) WHERE user_id=$7',
      [bio ?? null, timings ? JSON.stringify(timings) : null, weekly_off ?? null, is_available ?? null, consultation_fee ?? null, specialization?.trim() || null, req.user.id]
    );
  }
  const { rows } = await pool.query('SELECT id,role,name,email,phone,is_active FROM users WHERE id=$1', [req.user.id]);
  res.json(rows[0]);
}));

router.put('/me/password', authenticate, asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw new AppError('Current and new passwords are required', 400);
  if (String(newPassword).length < 6) throw new AppError('New password must be at least 6 characters', 400);
  const { rows } = await pool.query('SELECT password_hash FROM users WHERE id=$1', [req.user.id]);
  const ok = await bcrypt.compare(currentPassword, rows[0].password_hash);
  if (!ok) throw new AppError('Current password is incorrect', 400);
  const hash = await bcrypt.hash(newPassword, 10);
  await pool.query('UPDATE users SET password_hash=$1, updated_at=NOW() WHERE id=$2', [hash, req.user.id]);
  res.json({ message: 'Password updated' });
}));

export default router;
