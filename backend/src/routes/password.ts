import { Router } from 'express';
import { requestPasswordReset, resetPassword, changePassword } from '../controllers/passwordController';
import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * POST /api/password/request
 * Request password reset and send email
 * Body: { email }
 */
router.post('/request', requestPasswordReset);

/**
 * POST /api/password/reset
 * Reset password with token
 * Body: { email, token, password, confirmPassword }
 */
router.post('/reset', resetPassword);

/**
 * POST /api/password/change
 * Change password (authenticated user)
 * Headers: Authorization: Bearer {token}
 * Body: { currentPassword, newPassword, confirmPassword }
 */
router.post('/change', authenticate, changePassword);

export default router;
