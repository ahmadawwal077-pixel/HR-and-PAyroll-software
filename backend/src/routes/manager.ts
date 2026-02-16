import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/roles';
import { attachTenantContext } from '../middleware/multiTenancy';
import * as managerCtrl from '../controllers/managerController';

const router = Router();

// Apply authentication and tenancy middleware to all routes
router.use(authenticate);
router.use(attachTenantContext);

/**
 * GET /api/manager/dashboard-stats
 * Get manager dashboard statistics
 * Access: MANAGER only
 */
router.get(
  '/dashboard-stats',
  authorize(['MANAGER']),
  managerCtrl.getDashboardStats
);

/**
 * GET /api/manager/my-team
 * Get manager's team members
 * Access: MANAGER only
 * Query params: search, department, page, limit
 */
router.get(
  '/my-team',
  authorize(['MANAGER']),
  managerCtrl.getMyTeam
);

/**
 * GET /api/manager/pending-approvals
 * Get pending approvals for manager
 * Access: MANAGER only
 * Query params: type (leave, overtime, expenses), status
 */
router.get(
  '/pending-approvals',
  authorize(['MANAGER']),
  managerCtrl.getPendingApprovals
);

/**
 * POST /api/manager/approve-leave/:id
 * Approve a leave request
 * Access: MANAGER only
 */
router.post(
  '/approve-leave/:id',
  authorize(['MANAGER']),
  managerCtrl.approveLeave
);

/**
 * POST /api/manager/reject-leave/:id
 * Reject a leave request
 * Access: MANAGER only
 */
router.post(
  '/reject-leave/:id',
  authorize(['MANAGER']),
  managerCtrl.rejectLeave
);

/**
 * GET /api/manager/team-attendance
 * Get team attendance records
 * Access: MANAGER only
 * Query params: startDate, endDate, page, limit
 */
router.get(
  '/team-attendance',
  authorize(['MANAGER']),
  managerCtrl.getTeamAttendance
);

/**
 * GET /api/manager/team-performance
 * Get team performance metrics
 * Access: MANAGER only
 */
router.get(
  '/team-performance',
  authorize(['MANAGER']),
  managerCtrl.getTeamPerformance
);

export default router;
