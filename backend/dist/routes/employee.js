"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const employeeSelfServiceController_1 = require("../controllers/employeeSelfServiceController");
const auth_1 = require("../middleware/auth");
const employeeScope_1 = require("../middleware/employeeScope");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const router = (0, express_1.Router)();
// Setup multer for document uploads
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path_1.default.extname(file.originalname));
    }
});
const upload = (0, multer_1.default)({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (req, file, cb) => {
        const allowedMimes = [
            'application/pdf',
            'image/jpeg',
            'image/png',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        ];
        if (allowedMimes.includes(file.mimetype)) {
            cb(null, true);
        }
        else {
            cb(new Error('Invalid file type. Only PDF, DOC, DOCX, XLS, XLSX, JPG, PNG allowed.'));
        }
    }
});
// Setup multer for profile photos (images only, 5MB limit)
const photoStorage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/profiles/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'profile-' + uniqueSuffix + path_1.default.extname(file.originalname));
    }
});
const photoUpload = (0, multer_1.default)({
    storage: photoStorage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB for photos
    fileFilter: (req, file, cb) => {
        const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (allowedMimes.includes(file.mimetype)) {
            cb(null, true);
        }
        else {
            cb(new Error('Invalid file type. Only JPG, PNG, GIF, WebP allowed for photos.'));
        }
    }
});
// All employee routes require authentication with EMPLOYEE role
router.use(auth_1.authenticate);
router.use(employeeScope_1.employeeScope);
/**
 * GET /api/employee/profile - Get employee's own profile
 */
router.get('/profile', employeeSelfServiceController_1.getMyProfile);
/**
 * PUT /api/employee/profile - Update employee's own profile
 */
router.put('/profile', employeeSelfServiceController_1.updateMyProfile);
/**
 * GET /api/employee/payslips - Get employee's payslips
 */
router.get('/payslips', employeeSelfServiceController_1.getMyPayslips);
/**
 * GET /api/employee/payslips/:payslipId/download - Download payslip as CSV
 */
router.get('/payslips/:payslipId/download', employeeSelfServiceController_1.downloadPayslip);
/**
 * GET /api/employee/documents - Get employee's documents
 */
router.get('/documents', employeeSelfServiceController_1.getMyDocuments);
/**
 * POST /api/employee/documents - Upload document
 */
router.post('/documents', upload.single('file'), employeeSelfServiceController_1.uploadDocument);
/**
 * POST /api/employee/leave - Submit leave request
 */
router.post('/leave', employeeSelfServiceController_1.submitLeaveRequest);
/**
 * GET /api/employee/leave - Get employee's leave requests
 */
router.get('/leave', employeeSelfServiceController_1.getMyLeaveRequests);
/**
 * GET /api/employee/colleagues - Get colleagues directory
 */
router.get('/colleagues', employeeSelfServiceController_1.getColleaguesDirectory);
/**
 * POST /api/employee/profile-photo - Upload profile photo
 */
router.post('/profile-photo', photoUpload.single('photo'), employeeSelfServiceController_1.uploadProfilePhoto);
exports.default = router;
