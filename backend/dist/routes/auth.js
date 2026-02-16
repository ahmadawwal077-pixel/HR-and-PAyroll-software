"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController_1 = require("../controllers/authController");
const employeeAuthController_1 = require("../controllers/employeeAuthController");
const passwordController_1 = require("../controllers/passwordController");
const auth_1 = require("../middleware/auth");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
// Setup multer storage for company registration uploads
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/companies/');
    },
    filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, file.fieldname + '-' + unique + path_1.default.extname(file.originalname));
    }
});
const upload = (0, multer_1.default)({ storage, limits: { fileSize: 10 * 1024 * 1024 } });
const router = (0, express_1.Router)();
// ==================== AUTHENTICATION ====================
/**
 * POST /api/auth/register
 * Register new company and admin user
 * Body: { name, email, password, companyName }
 */
// Accept multipart form data for company registration (files optional)
router.post('/register', upload.fields([
    { name: 'certificateOfIncorporation', maxCount: 1 },
    { name: 'validID', maxCount: 1 },
    { name: 'companyLogo', maxCount: 1 }
]), authController_1.register);
/**
 * POST /api/auth/login
 * Login user and get JWT token
 * Body: { email, password }
 */
router.post('/login', authController_1.login);
/**
 * POST /api/auth/login-manager
 * Manager login with email and phone
 * Body: { email, phone }
 */
router.post('/login-manager', authController_1.loginManager);
/**
 * POST /api/auth/login-employee
 * Employee login with email and phone
 * Body: { email, phone }
 */
router.post('/login-employee', employeeAuthController_1.employeeLogin);
/**
 * POST /api/auth/logout
 * Logout user and blacklist token
 * Headers: Authorization: Bearer {token}
 */
router.post('/logout', auth_1.authenticate, authController_1.logout);
/**
 * GET /api/auth/profile
 * Get current authenticated user's profile
 * Headers: Authorization: Bearer {token}
 */
router.get('/profile', auth_1.authenticate, authController_1.getProfile);
// ==================== PASSWORD MANAGEMENT ====================
/**
 * POST /api/auth/password/request-reset
 * Request password reset and send email
 * Body: { email }
 */
router.post('/password/request-reset', passwordController_1.requestPasswordReset);
/**
 * POST /api/auth/password/reset
 * Reset password with token
 * Body: { email, token, password, confirmPassword }
 */
router.post('/password/reset', passwordController_1.resetPassword);
/**
 * POST /api/auth/password/change
 * Change password (authenticated user)
 * Headers: Authorization: Bearer {token}
 * Body: { currentPassword, newPassword, confirmPassword }
 */
router.post('/password/change', auth_1.authenticate, passwordController_1.changePassword);
exports.default = router;
