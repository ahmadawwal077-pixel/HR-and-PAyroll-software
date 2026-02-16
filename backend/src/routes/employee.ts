import { Router } from 'express'
import {
  getMyProfile,
  updateMyProfile,
  getMyPayslips,
  downloadPayslip,
  submitLeaveRequest,
  getMyLeaveRequests,
  getMyDocuments,
  getColleaguesDirectory,
  uploadDocument,
  uploadProfilePhoto
} from '../controllers/employeeSelfServiceController'
import { authenticate } from '../middleware/auth'
import { employeeScope } from '../middleware/employeeScope'
import multer from 'multer'
import path from 'path'

const router = Router();

// Setup multer for document uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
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
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, XLS, XLSX, JPG, PNG allowed.'));
    }
  }
});

// Setup multer for profile photos (images only, 5MB limit)
const photoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/profiles/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const photoUpload = multer({
  storage: photoStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB for photos
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPG, PNG, GIF, WebP allowed for photos.'));
    }
  }
});

// All employee routes require authentication with EMPLOYEE role
router.use(authenticate);
router.use(employeeScope);

/**
 * GET /api/employee/profile - Get employee's own profile
 */
router.get('/profile', getMyProfile);

/**
 * PUT /api/employee/profile - Update employee's own profile
 */
router.put('/profile', updateMyProfile);

/**
 * GET /api/employee/payslips - Get employee's payslips
 */
router.get('/payslips', getMyPayslips);

/**
 * GET /api/employee/payslips/:payslipId/download - Download payslip as CSV
 */
router.get('/payslips/:payslipId/download', downloadPayslip);

/**
 * GET /api/employee/documents - Get employee's documents
 */
router.get('/documents', getMyDocuments);

/**
 * POST /api/employee/documents - Upload document
 */
router.post('/documents', upload.single('file'), uploadDocument);

/**
 * POST /api/employee/leave - Submit leave request
 */
router.post('/leave', submitLeaveRequest);

/**
 * GET /api/employee/leave - Get employee's leave requests
 */
router.get('/leave', getMyLeaveRequests);

/**
 * GET /api/employee/colleagues - Get colleagues directory
 */
router.get('/colleagues', getColleaguesDirectory);

/**
 * POST /api/employee/profile-photo - Upload profile photo
 */
router.post('/profile-photo', photoUpload.single('photo'), uploadProfilePhoto);

export default router;
