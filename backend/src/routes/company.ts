/**
 * Company Routes
 * Manages company settings and information
 * All routes require authentication and multi-tenancy context
 */

import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/roles';
import { attachTenantContext } from '../middleware/multiTenancy';
import * as companyController from '../controllers/companyController';

const router = Router();

/**
 * All company routes require:
 * 1. Authentication (JWT token)
 * 2. Tenant context (company isolation)
 */
router.use(authenticate);
router.use(attachTenantContext);

/**
 * GET /api/company/info
 * Get company basic information
 * Access: All authenticated users
 */
router.get(
  '/info',
  companyController.getCompanyInfo
);

/**
 * PATCH /api/company/info
 * Update company basic information (name, email, address, etc.)
 * Access: COMPANY_ADMIN only
 */
router.patch(
  '/info',
  authorize(['COMPANY_ADMIN']),
  companyController.updateCompanyInfo
);

/**
 * GET /api/company/settings
 * Get company settings (payroll, leave, security, etc.)
 * Access: COMPANY_ADMIN and MANAGER
 */
router.get(
  '/settings',
  authorize(['COMPANY_ADMIN', 'MANAGER']),
  companyController.getCompanySettings
);

/**
 * PATCH /api/company/settings
 * Update company settings
 * Access: COMPANY_ADMIN only
 * 
 * Body:
 * {
 *   "settings": {
 *     "salaryPaymentDay": 15,
 *     "currency": "USD",
 *     "defaultAnnualLeaveBalance": 20,
 *     "twoFactorAuthRequired": true,
 *     ...
 *   }
 * }
 */
router.patch(
  '/settings',
  authorize(['COMPANY_ADMIN']),
  companyController.updateCompanySettings
);

export default router;
