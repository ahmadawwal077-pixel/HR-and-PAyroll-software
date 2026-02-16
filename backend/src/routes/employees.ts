import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/roles';
import { handleValidation } from '../middleware/validate';
import { attachTenantContext } from '../middleware/multiTenancy';
import * as employeeController from '../controllers/employeeController';
import { logger } from '../utils/logger';
import {
  createEmployeeRules,
  updateEmployeeByIdRules,
  listEmployeesRules,
  getEmployeeRules,
  deleteEmployeeRules
} from '../validations/employeeValidation';

const router = Router();

// ==================== MULTER SETUP ====================
const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');

// Ensure upload directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  logger.info(`Created uploads directory: ${uploadDir}`);
}

// Configure storage
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  }
});

// File filter
const fileFilter = (_req: any, file: any, cb: any) => {
  // Allow common document types
  const allowedMimes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/csv',
    'image/jpeg',
    'image/png',
    'image/gif'
  ];
  
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${file.mimetype} not allowed`), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB
});

// ==================== MIDDLEWARE ====================
// All employee routes require authentication
router.use(authenticate);

// Attach multi-tenancy context to all requests
// Ensures all operations are scoped to user's company
router.use(attachTenantContext);

// ==================== ROUTES ====================

/**
 * GET /api/employees/department-heads
 * Get all department heads
 * Middleware: All authenticated users
 * Super admin sees all companies, others see only their company
 */
router.get(
  '/department-heads',
  authorize(['SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'EMPLOYEE']),
  employeeController.getDepartmentHeads
);

/**
 * POST /api/employees/import/csv
 * Bulk import employees from CSV file
 * Middleware: COMPANY_ADMIN only
 */
router.post(
  '/import/csv',
  authorize(['COMPANY_ADMIN']),
  upload.single('file'),
  employeeController.importEmployeesCsv
);

/**
 * POST /api/employees
 * Create single employee
 * Middleware: COMPANY_ADMIN or MANAGER
 * Validation: firstName, lastName, email, employeeId required; others optional
 */
router.post(
  '/',
  authorize(['COMPANY_ADMIN', 'MANAGER']),
  createEmployeeRules(),
  handleValidation,
  employeeController.createEmployee
);

/**
 * GET /api/employees
 * List employees with search, filter, pagination
 * Middleware: COMPANY_ADMIN, MANAGER, or EMPLOYEE
 * Query:
 *   - q: search query (firstName, lastName, email, employeeId, position)
 *   - department: filter by department ID
 *   - employmentType: filter by FULL_TIME, PART_TIME, CONTRACT, TEMPORARY
 *   - page: page number (default: 1)
 *   - limit: items per page (default: 20, max: 100)
 */
router.get(
  '/',
  authorize(['COMPANY_ADMIN', 'MANAGER', 'EMPLOYEE']),
  listEmployeesRules(),
  handleValidation,
  employeeController.listEmployees
);

/**
 * GET /api/employees/:id
 * Get single employee by ID
 * Middleware: COMPANY_ADMIN, MANAGER, or EMPLOYEE
 */
router.get(
  '/:id',
  authorize(['COMPANY_ADMIN', 'MANAGER', 'EMPLOYEE']),
  getEmployeeRules(),
  handleValidation,
  employeeController.getEmployee
);

/**
 * POST /api/employees/:id/documents
 * Upload document for employee
 * Middleware: COMPANY_ADMIN, MANAGER, or EMPLOYEE
 */
router.post(
  '/:id/documents',
  authorize(['COMPANY_ADMIN', 'MANAGER', 'EMPLOYEE']),
  upload.single('file'),
  employeeController.uploadDocument
);

/**
 * PUT /api/employees/:id
 * Update employee information
 * Middleware: COMPANY_ADMIN or MANAGER
 * Cannot update: employeeId, company, isArchived
 */
router.put(
  '/:id',
  authorize(['COMPANY_ADMIN', 'MANAGER']),
  updateEmployeeByIdRules(),
  handleValidation,
  employeeController.updateEmployee
);

/**
 * DELETE /api/employees/:id
 * Soft delete (archive) employee
 * Middleware: COMPANY_ADMIN only
 */
router.delete(
  '/:id',
  authorize(['COMPANY_ADMIN']),
  deleteEmployeeRules(),
  handleValidation,
  employeeController.deleteEmployee
);

export default router;
