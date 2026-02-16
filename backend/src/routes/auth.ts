import { Router } from 'express';
import { register, login, logout, getProfile, loginManager } from '../controllers/authController';
import { employeeLogin } from '../controllers/employeeAuthController';
import { requestPasswordReset, resetPassword, changePassword } from '../controllers/passwordController';
import { authenticate } from '../middleware/auth';
import multer from 'multer'
import path from 'path'

// Setup multer storage for company registration uploads
const storage = multer.diskStorage({
	destination: (req, file, cb) => {
		cb(null, 'uploads/companies/');
	},
	filename: (req, file, cb) => {
		const unique = Date.now() + '-' + Math.round(Math.random() * 1e9)
		cb(null, file.fieldname + '-' + unique + path.extname(file.originalname))
	}
})

const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } })

const router = Router();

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
]), register);

/**
 * POST /api/auth/login
 * Login user and get JWT token
 * Body: { email, password }
 */
router.post('/login', login);

/**
 * POST /api/auth/login-manager
 * Manager login with email and phone
 * Body: { email, phone }
 */
router.post('/login-manager', loginManager);

/**
 * POST /api/auth/login-employee
 * Employee login with email and phone
 * Body: { email, phone }
 */
router.post('/login-employee', employeeLogin);

/**
 * POST /api/auth/logout
 * Logout user and blacklist token
 * Headers: Authorization: Bearer {token}
 */
router.post('/logout', authenticate, logout);

/**
 * GET /api/auth/profile
 * Get current authenticated user's profile
 * Headers: Authorization: Bearer {token}
 */
router.get('/profile', authenticate, getProfile);

// ==================== PASSWORD MANAGEMENT ====================
/**
 * POST /api/auth/password/request-reset
 * Request password reset and send email
 * Body: { email }
 */
router.post('/password/request-reset', requestPasswordReset);

/**
 * POST /api/auth/password/reset
 * Reset password with token
 * Body: { email, token, password, confirmPassword }
 */
router.post('/password/reset', resetPassword);

/**
 * POST /api/auth/password/change
 * Change password (authenticated user)
 * Headers: Authorization: Bearer {token}
 * Body: { currentPassword, newPassword, confirmPassword }
 */
router.post('/password/change', authenticate, changePassword);

export default router;
