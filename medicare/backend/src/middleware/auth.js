import jwt from 'jsonwebtoken';
import { pool } from '../db.js';
import { AppError } from '../utils/errors.js';

const JWT_SECRET = process.env.JWT_SECRET || 'medicare_dev_secret_2026_key';

export function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
}

export async function authenticate(req, _res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError('Authentication required', 401));
  }
  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const { rows } = await pool.query('SELECT id, role, email, name, is_active FROM users WHERE id=$1', [payload.id]);
    if (!rows.length) return next(new AppError('Invalid token user', 401));
    if (!rows[0].is_active) return next(new AppError('Account is deactivated', 403));
    req.user = rows[0];
    next();
  } catch {
    next(new AppError('Invalid or expired token', 401));
  }
}

export function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(new AppError('Authentication required', 401));
    if (!roles.includes(req.user.role)) return next(new AppError('Forbidden: insufficient role', 403));
    next();
  };
}
