"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTeamPerformance = exports.getTeamAttendance = exports.rejectLeave = exports.approveLeave = exports.getPendingApprovals = exports.getMyTeam = exports.getDashboardStats = void 0;
const Employee_1 = __importDefault(require("../models/Employee"));
const LeaveRequest_1 = __importDefault(require("../models/LeaveRequest"));
const Attendance_1 = __importDefault(require("../models/Attendance"));
const User_1 = __importDefault(require("../models/User"));
const logger_1 = require("../utils/logger");
/**
 * Get manager dashboard statistics
 * GET /api/manager/dashboard-stats
 */
const getDashboardStats = async (req, res) => {
    try {
        const userId = req.user?._id;
        const user = await User_1.default.findById(userId);
        if (!user || user.role !== 'MANAGER') {
            return res.status(403).json({ error: 'Unauthorized: Only managers can access this' });
        }
        // Find manager's employee record
        const manager = await Employee_1.default.findOne({ email: user.email, company: user.company })
            .populate('department');
        if (!manager) {
            return res.status(404).json({ error: 'Manager employee record not found' });
        }
        // Get team members (direct reports + department members)
        const teamMembers = await Employee_1.default.find({
            $or: [
                { manager: manager._id },
                { department: { $in: manager.department ? [manager.department] : [] } }
            ],
            company: user.company,
            isArchived: false
        }).populate(['manager', 'department']);
        // Get pending leave requests
        const pendingLeaves = await LeaveRequest_1.default.find({
            manager: manager._id,
            status: 'pending',
            company: user.company
        }).populate('employee');
        // Get today's attendance for team
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const todayAttendance = await Attendance_1.default.find({
            employee: { $in: teamMembers.map(m => m._id) },
            date: { $gte: today, $lt: tomorrow }
        }).populate('employee');
        // Calculate statistics
        const totalTeamMembers = teamMembers.length;
        const presentToday = todayAttendance.filter(a => a.status === 'present' || a.status === 'wfh').length;
        const absentToday = todayAttendance.filter(a => a.status === 'absent').length;
        const lateToday = todayAttendance.filter(a => a.status === 'late').length;
        return res.status(200).json({
            success: true,
            data: {
                manager: {
                    id: manager._id,
                    name: `${manager.firstName} ${manager.lastName}`,
                    position: manager.position,
                    department: manager.department?.name || 'N/A'
                },
                teamStats: {
                    totalMembers: totalTeamMembers,
                    presentToday,
                    absentToday,
                    lateToday,
                    remoteToday: todayAttendance.filter(a => a.isRemote).length
                },
                pendingApprovals: {
                    leaves: pendingLeaves.length,
                    overtime: 0,
                    expenses: 0
                },
                recentActivity: {
                    pendingLeaves: pendingLeaves.slice(0, 5).map(l => ({
                        id: l._id,
                        employee: `${l.employee?.firstName || ''} ${l.employee?.lastName || ''}`,
                        type: l.leaveType,
                        startDate: l.startDate,
                        endDate: l.endDate,
                        daysRequested: l.numberOfDays,
                        status: l.status
                    }))
                }
            }
        });
    }
    catch (err) {
        logger_1.logger.error('Error getting dashboard stats:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getDashboardStats = getDashboardStats;
/**
 * Get manager's team members
 * GET /api/manager/my-team
 */
const getMyTeam = async (req, res) => {
    try {
        const userId = req.user?._id;
        const { search, department, page = 1, limit = 20 } = req.query;
        const user = await User_1.default.findById(userId);
        if (!user || user.role !== 'MANAGER') {
            return res.status(403).json({ error: 'Unauthorized: Only managers can access this' });
        }
        const manager = await Employee_1.default.findOne({ email: user.email, company: user.company })
            .populate('department');
        if (!manager) {
            return res.status(404).json({ error: 'Manager employee record not found' });
        }
        let query = {
            $or: [
                { manager: manager._id },
                { department: { $in: manager.department ? [manager.department] : [] } }
            ],
            company: user.company,
            isArchived: false
        };
        // Ensure we don't include the manager themselves
        query._id = { $ne: manager._id };
        if (search) {
            query.$and = [
                {
                    $or: [
                        { firstName: { $regex: search, $options: 'i' } },
                        { lastName: { $regex: search, $options: 'i' } },
                        { email: { $regex: search, $options: 'i' } },
                        { phone: { $regex: search, $options: 'i' } }
                    ]
                }
            ];
        }
        if (department) {
            query.department = department;
        }
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const teamMembers = await Employee_1.default.find(query)
            .populate(['department', 'manager'])
            .skip(skip)
            .limit(parseInt(limit))
            .sort({ firstName: 1 });
        const total = await Employee_1.default.countDocuments(query);
        return res.status(200).json({
            success: true,
            data: teamMembers,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    }
    catch (err) {
        logger_1.logger.error('Error getting team:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getMyTeam = getMyTeam;
/**
 * Get pending approvals for manager
 * GET /api/manager/pending-approvals
 */
const getPendingApprovals = async (req, res) => {
    try {
        const userId = req.user?._id;
        const { type = 'leave', status = 'pending' } = req.query;
        const user = await User_1.default.findById(userId);
        if (!user || user.role !== 'MANAGER') {
            return res.status(403).json({ error: 'Unauthorized: Only managers can access this' });
        }
        const manager = await Employee_1.default.findOne({ email: user.email, company: user.company });
        if (!manager) {
            return res.status(404).json({ error: 'Manager employee record not found' });
        }
        if (type === 'leave') {
            // Find employees who have this manager referenced on their Employee record (manager stores a User id)
            const directReports = await Employee_1.default.find({ manager: user._id, company: user.company }).select('_id');
            const directReportIds = directReports.map(d => d._id);
            // Query leave requests where either the leave.manager is the manager's Employee _id
            // OR the leave was submitted by an employee who references this manager on their Employee record
            const leaves = await LeaveRequest_1.default.find({
                $and: [
                    { status },
                    { company: user.company },
                    {
                        $or: [
                            { manager: manager._id },
                            { employee: { $in: directReportIds } }
                        ]
                    }
                ]
            })
                .populate('employee')
                .sort({ createdAt: -1 });
            return res.status(200).json({
                success: true,
                data: leaves
            });
        }
        // Add other approval types here (overtime, expenses)
        return res.status(200).json({
            success: true,
            data: []
        });
    }
    catch (err) {
        logger_1.logger.error('Error getting pending approvals:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getPendingApprovals = getPendingApprovals;
/**
 * Approve leave request
 * POST /api/manager/approve-leave/:id
 */
const approveLeave = async (req, res) => {
    try {
        const { id } = req.params;
        const { comment } = req.body;
        const userId = req.user?._id;
        const user = await User_1.default.findById(userId);
        if (!user || user.role !== 'MANAGER') {
            return res.status(403).json({ error: 'Unauthorized: Only managers can access this' });
        }
        const leave = await LeaveRequest_1.default.findById(id);
        if (!leave) {
            return res.status(404).json({ error: 'Leave request not found' });
        }
        leave.status = 'approved';
        leave.approvedByManager = true;
        leave.managerComment = comment;
        leave.approvedAt = new Date();
        await leave.save();
        return res.status(200).json({
            success: true,
            message: 'Leave approved successfully',
            data: leave
        });
    }
    catch (err) {
        logger_1.logger.error('Error approving leave:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.approveLeave = approveLeave;
/**
 * Reject leave request
 * POST /api/manager/reject-leave/:id
 */
const rejectLeave = async (req, res) => {
    try {
        const { id } = req.params;
        const { comment } = req.body;
        const userId = req.user?._id;
        const user = await User_1.default.findById(userId);
        if (!user || user.role !== 'MANAGER') {
            return res.status(403).json({ error: 'Unauthorized: Only managers can access this' });
        }
        const leave = await LeaveRequest_1.default.findById(id);
        if (!leave) {
            return res.status(404).json({ error: 'Leave request not found' });
        }
        leave.status = 'rejected';
        leave.managerComment = comment;
        leave.rejectedAt = new Date();
        await leave.save();
        return res.status(200).json({
            success: true,
            message: 'Leave rejected successfully',
            data: leave
        });
    }
    catch (err) {
        logger_1.logger.error('Error rejecting leave:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.rejectLeave = rejectLeave;
/**
 * Get team attendance for a date range
 * GET /api/manager/team-attendance
 */
const getTeamAttendance = async (req, res) => {
    try {
        const userId = req.user?._id;
        const { startDate, endDate, page = 1, limit = 20 } = req.query;
        const user = await User_1.default.findById(userId);
        if (!user || user.role !== 'MANAGER') {
            return res.status(403).json({ error: 'Unauthorized: Only managers can access this' });
        }
        const manager = await Employee_1.default.findOne({ email: user.email, company: user.company });
        if (!manager) {
            return res.status(404).json({ error: 'Manager employee record not found' });
        }
        // Get team members
        const teamMembers = await Employee_1.default.find({
            $or: [
                { manager: manager._id },
                { department: { $in: manager.department ? [manager.department] : [] } }
            ],
            company: user.company,
            isArchived: false
        });
        const query = {
            employee: { $in: teamMembers.map(m => m._id) },
            company: user.company
        };
        if (startDate || endDate) {
            query.date = {};
            if (startDate)
                query.date.$gte = new Date(startDate);
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                query.date.$lte = end;
            }
        }
        else {
            // Default to last 30 days
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            query.date = { $gte: thirtyDaysAgo };
        }
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const attendance = await Attendance_1.default.find(query)
            .populate('employee')
            .skip(skip)
            .limit(parseInt(limit))
            .sort({ date: -1 });
        const total = await Attendance_1.default.countDocuments(query);
        return res.status(200).json({
            success: true,
            data: attendance,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    }
    catch (err) {
        logger_1.logger.error('Error getting team attendance:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getTeamAttendance = getTeamAttendance;
/**
 * Get team performance metrics
 * GET /api/manager/team-performance
 */
const getTeamPerformance = async (req, res) => {
    try {
        const userId = req.user?._id;
        const user = await User_1.default.findById(userId);
        if (!user || user.role !== 'MANAGER') {
            return res.status(403).json({ error: 'Unauthorized: Only managers can access this' });
        }
        const manager = await Employee_1.default.findOne({ email: user.email, company: user.company });
        if (!manager) {
            return res.status(404).json({ error: 'Manager employee record not found' });
        }
        const teamMembers = await Employee_1.default.find({
            $or: [
                { manager: manager._id },
                { department: { $in: manager.department ? [manager.department] : [] } }
            ],
            company: user.company,
            isArchived: false
        }).populate('department');
        // Get attendance metrics for the last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const attendance = await Attendance_1.default.find({
            employee: { $in: teamMembers.map(m => m._id) },
            date: { $gte: thirtyDaysAgo },
            company: user.company
        });
        // Calculate metrics
        const performanceData = teamMembers.map(member => {
            const memberAttendance = attendance.filter(a => a.employee?.toString() === member._id.toString());
            const presentCount = memberAttendance.filter(a => a.status === 'present' || a.status === 'wfh').length;
            const absentCount = memberAttendance.filter(a => a.status === 'absent').length;
            const lateCount = memberAttendance.filter(a => a.status === 'late').length;
            return {
                employee: {
                    id: member._id,
                    name: `${member.firstName} ${member.lastName}`,
                    position: member.position,
                    department: member.department?.name
                },
                metrics: {
                    presentDays: presentCount,
                    absentDays: absentCount,
                    lateDays: lateCount,
                    attendanceRate: memberAttendance.length > 0
                        ? ((presentCount / memberAttendance.length) * 100).toFixed(2)
                        : 0
                }
            };
        });
        return res.status(200).json({
            success: true,
            data: performanceData
        });
    }
    catch (err) {
        logger_1.logger.error('Error getting team performance:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getTeamPerformance = getTeamPerformance;
