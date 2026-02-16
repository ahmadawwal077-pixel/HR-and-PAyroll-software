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
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const roles_1 = require("../middleware/roles");
const multiTenancy_1 = require("../middleware/multiTenancy");
const managerCtrl = __importStar(require("../controllers/managerController"));
const router = (0, express_1.Router)();
// Apply authentication and tenancy middleware to all routes
router.use(auth_1.authenticate);
router.use(multiTenancy_1.attachTenantContext);
/**
 * GET /api/manager/dashboard-stats
 * Get manager dashboard statistics
 * Access: MANAGER only
 */
router.get('/dashboard-stats', (0, roles_1.authorize)(['MANAGER']), managerCtrl.getDashboardStats);
/**
 * GET /api/manager/my-team
 * Get manager's team members
 * Access: MANAGER only
 * Query params: search, department, page, limit
 */
router.get('/my-team', (0, roles_1.authorize)(['MANAGER']), managerCtrl.getMyTeam);
/**
 * GET /api/manager/pending-approvals
 * Get pending approvals for manager
 * Access: MANAGER only
 * Query params: type (leave, overtime, expenses), status
 */
router.get('/pending-approvals', (0, roles_1.authorize)(['MANAGER']), managerCtrl.getPendingApprovals);
/**
 * POST /api/manager/approve-leave/:id
 * Approve a leave request
 * Access: MANAGER only
 */
router.post('/approve-leave/:id', (0, roles_1.authorize)(['MANAGER']), managerCtrl.approveLeave);
/**
 * POST /api/manager/reject-leave/:id
 * Reject a leave request
 * Access: MANAGER only
 */
router.post('/reject-leave/:id', (0, roles_1.authorize)(['MANAGER']), managerCtrl.rejectLeave);
/**
 * GET /api/manager/team-attendance
 * Get team attendance records
 * Access: MANAGER only
 * Query params: startDate, endDate, page, limit
 */
router.get('/team-attendance', (0, roles_1.authorize)(['MANAGER']), managerCtrl.getTeamAttendance);
/**
 * GET /api/manager/team-performance
 * Get team performance metrics
 * Access: MANAGER only
 */
router.get('/team-performance', (0, roles_1.authorize)(['MANAGER']), managerCtrl.getTeamPerformance);
exports.default = router;
