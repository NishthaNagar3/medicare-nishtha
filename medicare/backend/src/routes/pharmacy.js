import express from 'express';
import { pool } from '../db.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

const mapMedicineFlags = (m) => {
  const today = new Date().toISOString().slice(0, 10);
  const exp = String(m.expiry_date).slice(0, 10);
  return {
    ...m,
    expiry_date: exp,
    low_stock: m.stock > 0 && m.stock < 10,
    out_of_stock: m.stock === 0,
    expired: exp < today
  };
};

router.get('/medicines', asyncHandler(async (req, res) => {
  const { search = '', category, includeInactive, page = 1 } = req.query;
  const params = [];
  const where = [];
  if (includeInactive !== 'true') where.push('is_active = TRUE');
  if (search.trim()) {
    params.push(`%${search.trim()}%`);
    where.push(`(name ILIKE $${params.length} OR category ILIKE $${params.length} OR description ILIKE $${params.length})`);
  }
  if (category && category !== 'All') {
    params.push(category);
    where.push(`category = $${params.length}`);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const limit = Number(req.query.limit) === 100 ? 100 : 10;
  const pageNum = Math.max(1, Number(page) || 1);
  const offset = (pageNum - 1) * limit;

  const countRes = await pool.query(`SELECT COUNT(*)::int AS total FROM medicines ${whereSql}`, params);
  const total = countRes.rows[0].total;
  params.push(limit, offset);
  const { rows } = await pool.query(
    `SELECT *, expiry_date::text AS expiry_date FROM medicines ${whereSql} ORDER BY name ASC LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  res.json({ data: rows.map(mapMedicineFlags), total, page: pageNum, totalPages: Math.max(1, Math.ceil(total / limit)) });
}));

router.post('/medicines', authenticate, authorize('PHARMACIST', 'ADMIN'), asyncHandler(async (req, res) => {
  const { name, category, description, price, stock, expiry_date } = req.body;
  if (!name || !category || price === undefined || stock === undefined || !expiry_date) {
    throw new AppError('name, category, price, stock, and expiry_date are required', 400);
  }
  if (Number(price) < 0 || Number(stock) < 0) throw new AppError('price and stock must be non-negative', 400);
  const { rows } = await pool.query(
    'INSERT INTO medicines(name,category,description,price,stock,expiry_date) VALUES($1,$2,$3,$4,$5,$6) RETURNING *, expiry_date::text AS expiry_date',
    [name.trim(), category.trim(), description || '', Number(price), Number(stock), expiry_date]
  );
  res.status(201).json(mapMedicineFlags(rows[0]));
}));

router.put('/medicines/:id', authenticate, authorize('PHARMACIST', 'ADMIN'), asyncHandler(async (req, res) => {
  const { name, category, description, price, stock, expiry_date, is_active } = req.body;
  if (price !== undefined && Number(price) < 0) throw new AppError('price must be non-negative', 400);
  if (stock !== undefined && Number(stock) < 0) throw new AppError('stock must be non-negative', 400);
  const { rows } = await pool.query(
    `UPDATE medicines SET
      name = COALESCE($1, name),
      category = COALESCE($2, category),
      description = COALESCE($3, description),
      price = COALESCE($4, price),
      stock = COALESCE($5, stock),
      expiry_date = COALESCE($6, expiry_date),
      is_active = COALESCE($7, is_active)
     WHERE id=$8 RETURNING *, expiry_date::text AS expiry_date`,
    [name ?? null, category ?? null, description ?? null, price ?? null, stock ?? null, expiry_date ?? null, is_active ?? null, req.params.id]
  );
  if (!rows.length) throw new AppError('Medicine not found', 404);
  res.json(mapMedicineFlags(rows[0]));
}));

router.delete('/medicines/:id', authenticate, authorize('PHARMACIST', 'ADMIN'), asyncHandler(async (req, res) => {
  const { rows } = await pool.query('UPDATE medicines SET is_active=FALSE WHERE id=$1 RETURNING id', [req.params.id]);
  if (!rows.length) throw new AppError('Medicine not found', 404);
  res.json({ message: 'Medicine soft-deleted', id: rows[0].id });
}));

router.post('/orders', authenticate, authorize('PATIENT'), asyncHandler(async (req, res) => {
  const { items, prescription_id } = req.body;
  if (!Array.isArray(items) || !items.length) throw new AppError('Order items are required', 400);

  const p = await pool.query('SELECT id FROM patients WHERE user_id=$1', [req.user.id]);
  if (!p.rows.length) throw new AppError('Patient profile not found', 404);
  const patientId = p.rows[0].id;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const today = new Date().toISOString().slice(0, 10);
    let totalAmount = 0;
    const resolvedItems = [];

    for (const item of items) {
      const qty = Number(item.qty);
      if (!item.medicine_id || !Number.isInteger(qty) || qty <= 0) {
        throw new AppError('Each item must have a valid medicine_id and positive integer qty', 400);
      }
      const mRes = await client.query(
        'SELECT *, expiry_date::text AS expiry_date FROM medicines WHERE id=$1 FOR UPDATE',
        [item.medicine_id]
      );
      if (!mRes.rows.length || !mRes.rows[0].is_active) {
        throw new AppError('Medicine is unavailable', 400);
      }
      const med = mRes.rows[0];
      if (String(med.expiry_date).slice(0, 10) < today) {
        throw new AppError(`${med.name} is expired and cannot be ordered`, 400);
      }
      if (med.stock === 0) {
        throw new AppError(`${med.name} is out of stock`, 400);
      }
      if (qty > med.stock) {
        throw new AppError(`Only ${med.stock} left in stock for ${med.name}`, 400);
      }
      await client.query('UPDATE medicines SET stock = stock - $1 WHERE id=$2', [qty, med.id]);
      const price = Number(med.price);
      totalAmount += price * qty;
      resolvedItems.push({ medicine_id: med.id, qty, price });
    }

    const oRes = await client.query(
      "INSERT INTO orders(patient_id,prescription_id,total_amount,status) VALUES($1,$2,$3,'PENDING') RETURNING *",
      [patientId, prescription_id || null, totalAmount.toFixed(2)]
    );
    const order = oRes.rows[0];
    for (const ri of resolvedItems) {
      await client.query('INSERT INTO order_items(order_id,medicine_id,qty,price) VALUES($1,$2,$3,$4)', [order.id, ri.medicine_id, ri.qty, ri.price]);
    }
    await client.query('COMMIT');
    res.status(201).json(order);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}));

router.get('/orders', authenticate, authorize('PATIENT', 'PHARMACIST', 'ADMIN'), asyncHandler(async (req, res) => {
  const { search = '', status, page = 1 } = req.query;
  const params = [];
  const where = [];
  if (req.user.role === 'PATIENT') {
    const p = await pool.query('SELECT id FROM patients WHERE user_id=$1', [req.user.id]);
    params.push(p.rows[0]?.id || -1);
    where.push(`o.patient_id = $${params.length}`);
  }
  if (status) {
    params.push(status);
    where.push(`o.status = $${params.length}`);
  }
  if (search.trim()) {
    params.push(`%${search.trim()}%`);
    where.push(`(pu.name ILIKE $${params.length} OR o.id::text ILIKE $${params.length})`);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const limit = 10;
  const pageNum = Math.max(1, Number(page) || 1);
  const offset = (pageNum - 1) * limit;

  const baseFrom = 'FROM orders o JOIN patients p ON o.patient_id=p.id JOIN users pu ON p.user_id=pu.id';
  const countRes = await pool.query(`SELECT COUNT(*)::int AS total ${baseFrom} ${whereSql}`, params);
  const total = countRes.rows[0].total;

  params.push(limit, offset);
  const { rows } = await pool.query(
    `SELECT o.*, pu.name AS patient_name, pu.phone AS patient_phone ${baseFrom} ${whereSql} ORDER BY o.created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  for (const o of rows) {
    const itemsRes = await pool.query(
      'SELECT oi.*, m.name AS medicine_name FROM order_items oi JOIN medicines m ON oi.medicine_id=m.id WHERE oi.order_id=$1',
      [o.id]
    );
    o.items = itemsRes.rows;
  }
  res.json({ data: rows, total, page: pageNum, totalPages: Math.max(1, Math.ceil(total / limit)) });
}));

router.put('/orders/:id/status', authenticate, authorize('PHARMACIST', 'ADMIN'), asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['DELIVERED', 'CANCELLED'].includes(status)) throw new AppError('Invalid order status', 400);
  const { rows } = await pool.query('SELECT * FROM orders WHERE id=$1', [req.params.id]);
  if (!rows.length) throw new AppError('Order not found', 404);
  if (rows[0].status !== 'PENDING') throw new AppError('Only PENDING orders can be updated', 400);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    if (status === 'CANCELLED') {
      const items = await client.query('SELECT * FROM order_items WHERE order_id=$1', [rows[0].id]);
      for (const it of items.rows) {
        await client.query('UPDATE medicines SET stock = stock + $1 WHERE id=$2', [it.qty, it.medicine_id]);
      }
    }
    const upd = await client.query('UPDATE orders SET status=$1 WHERE id=$2 RETURNING *', [status, rows[0].id]);
    await client.query('COMMIT');
    res.json(upd.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}));

export default router;
