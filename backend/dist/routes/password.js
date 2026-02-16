"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const passwordController_1 = require("../controllers/passwordController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
/**
 * POST /api/password/request
 * Request password reset and send email
 * Body: { email }
 */
router.post('/request', passwordController_1.requestPasswordReset);
/**
 * POST /api/password/reset
 * Reset password with token
 * Body: { email, token, password, confirmPassword }
 */
router.post('/reset', passwordController_1.resetPassword);
/**
 * POST /api/password/change
 * Change password (authenticated user)
 * Headers: Authorization: Bearer {token}
 * Body: { currentPassword, newPassword, confirmPassword }
 */
router.post('/change', auth_1.authenticate, passwordController_1.changePassword);
exports.default = router;
