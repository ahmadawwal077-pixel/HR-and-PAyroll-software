"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const auth_1 = require("../middleware/auth");
const roles_1 = require("../middleware/roles");
const validate_1 = require("../middleware/validate");
const multiTenancy_1 = require("../middleware/multiTenancy");
const employeeController = __importStar(require("../controllers/employeeController"));
const logger_1 = require("../utils/logger");
const employeeValidation_1 = require("../validations/employeeValidation");
const router = (0, express_1.Router)();
// ==================== MULTER SETUP ====================
const uploadDir = process.env.UPLOAD_DIR || path_1.default.join(process.cwd(), 'uploads');
// Ensure upload directory exists
if (!fs_1.default.existsSync(uploadDir)) {
    fs_1.default.mkdirSync(uploadDir, { recursive: true });
    logger_1.logger.info(`Created uploads directory: ${uploadDir}`);
}
// Configure storage
const storage = multer_1.default.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, `${uniqueSuffix}-${file.originalname}`);
    }
});
// File filter
const fileFilter = (_req, file, cb) => {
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
    }
    else {
        cb(new Error(`File type ${file.mimetype} not allowed`), false);
    }
};
const upload = (0, multer_1.default)({
    storage,
    fileFilter,
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB
});
// ==================== MIDDLEWARE ====================
// All employee routes require authentication
router.use(auth_1.authenticate);
// Attach multi-tenancy context to all requests
// Ensures all operations are scoped to user's company
router.use(multiTenancy_1.attachTenantContext);
// ==================== ROUTES ====================
/**
 * GET /api/employees/department-heads
 * Get all department heads
 * Middleware: All authenticated users
 * Super admin sees all companies, others see only their company
 */
router.get('/department-heads', (0, roles_1.authorize)(['SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'EMPLOYEE']), employeeController.getDepartmentHeads);
/**
 * POST /api/employees/import/csv
 * Bulk import employees from CSV file
 * Middleware: COMPANY_ADMIN only
 */
router.post('/import/csv', (0, roles_1.authorize)(['COMPANY_ADMIN']), upload.single('file'), employeeController.importEmployeesCsv);
/**
 * POST /api/employees
 * Create single employee
 * Middleware: COMPANY_ADMIN or MANAGER
 * Validation: firstName, lastName, email, employeeId required; others optional
 */
router.post('/', (0, roles_1.authorize)(['COMPANY_ADMIN', 'MANAGER']), (0, employeeValidation_1.createEmployeeRules)(), validate_1.handleValidation, employeeController.createEmployee);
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
router.get('/', (0, roles_1.authorize)(['COMPANY_ADMIN', 'MANAGER', 'EMPLOYEE']), (0, employeeValidation_1.listEmployeesRules)(), validate_1.handleValidation, employeeController.listEmployees);
/**
 * GET /api/employees/:id
 * Get single employee by ID
 * Middleware: COMPANY_ADMIN, MANAGER, or EMPLOYEE
 */
router.get('/:id', (0, roles_1.authorize)(['COMPANY_ADMIN', 'MANAGER', 'EMPLOYEE']), (0, employeeValidation_1.getEmployeeRules)(), validate_1.handleValidation, employeeController.getEmployee);
/**
 * POST /api/employees/:id/documents
 * Upload document for employee
 * Middleware: COMPANY_ADMIN, MANAGER, or EMPLOYEE
 */
router.post('/:id/documents', (0, roles_1.authorize)(['COMPANY_ADMIN', 'MANAGER', 'EMPLOYEE']), upload.single('file'), employeeController.uploadDocument);
/**
 * PUT /api/employees/:id
 * Update employee information
 * Middleware: COMPANY_ADMIN or MANAGER
 * Cannot update: employeeId, company, isArchived
 */
router.put('/:id', (0, roles_1.authorize)(['COMPANY_ADMIN', 'MANAGER']), (0, employeeValidation_1.updateEmployeeByIdRules)(), validate_1.handleValidation, employeeController.updateEmployee);
/**
 * DELETE /api/employees/:id
 * Soft delete (archive) employee
 * Middleware: COMPANY_ADMIN only
 */
router.delete('/:id', (0, roles_1.authorize)(['COMPANY_ADMIN']), (0, employeeValidation_1.deleteEmployeeRules)(), validate_1.handleValidation, employeeController.deleteEmployee);
exports.default = router;
