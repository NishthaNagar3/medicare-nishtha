import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import doctorRoutes from './routes/doctors.js';
import appointmentRoutes from './routes/appointments.js';
import prescriptionRoutes from './routes/prescriptions.js';
import pharmacyRoutes from './routes/pharmacy.js';
import labRoutes from './routes/labs.js';
import adminRoutes from './routes/admin.js';
import dashboardRoutes from './routes/dashboards.js';
import aiRoutes from './routes/ai.js';
import { AppError, errorHandler } from './utils/errors.js';

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
app.use('/api', authRoutes);
app.use('/api', doctorRoutes);
app.use('/api', appointmentRoutes);
app.use('/api', prescriptionRoutes);
app.use('/api', pharmacyRoutes);
app.use('/api', labRoutes);
app.use('/api', adminRoutes);
app.use('/api', dashboardRoutes);
app.use('/api', aiRoutes);

app.use((_req, _res, next) => next(new AppError('Route not found', 404)));
app.use(errorHandler);

export default app;
