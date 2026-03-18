import express from 'express';
import dotenv from 'dotenv';
import morgan from 'morgan';
import cors from 'cors';
import { connectDB } from './config/db';
import authRoutes from './routes/auth';
import employeeRoutes from './routes/employees';
import employeeSelfServiceRoutes from './routes/employee';
import passwordRoutes from './routes/password';
import departmentRoutes from './routes/departments';
import salaryRoutes from './routes/salaries';
import companyRoutes from './routes/company';
import deductionRoutes from './routes/deductions';
import managerRoutes from './routes/manager';
import messagingRoutes from './routes/messaging';
import debugRoutes from './routes/debug';
import recruitmentRoutes from './routes/recruitment';
import { errorHandler } from './utils/errorHandler';
import logger from './utils/logger';

// morgan -> winston stream
const stream = { write: (message: string) => logger.info(message.trim()) };

dotenv.config();

const app = express();
app.use(express.json());
app.use(morgan('dev', { stream }));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

connectDB();

app.use('/api/auth', authRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/employee', employeeSelfServiceRoutes);
app.use('/api/password', passwordRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/salaries', salaryRoutes);
app.use('/api/deductions', deductionRoutes);
app.use('/api/manager', managerRoutes);
app.use('/api/messages', messagingRoutes);
app.use('/api/debug', debugRoutes);
app.use('/api/recruitment', recruitmentRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
