import { Response } from 'express';
import Employee from '../models/Employee';
import LeaveRequest from '../models/LeaveRequest';
import Attendance from '../models/Attendance';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

/**
 * Get manager dashboard statistics
 * GET /api/manager/dashboard-stats
 */
export const getDashboardStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const user = await User.findById(userId);
    
    if (!user || user.role !== 'MANAGER') {
      return res.status(403).json({ error: 'Unauthorized: Only managers can access this' });
    }

    // Find manager's employee record
    const manager = await Employee.findOne({ email: user.email, company: user.company })
      .populate('department');
    if (!manager) {
      return res.status(404).json({ error: 'Manager employee record not found' });
    }

    // Get team members (direct reports + department members)
    const teamMembers = await Employee.find({
      $or: [
        { manager: manager._id },
        { department: { $in: manager.department ? [manager.department] : [] } }
      ],
      company: user.company,
      isArchived: false
    }).populate(['manager', 'department']);

    // Get pending leave requests
    const pendingLeaves = await LeaveRequest.find({
      manager: manager._id,
      status: 'pending',
      company: user.company
    }).populate('employee');

    // Get today's attendance for team
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayAttendance = await Attendance.find({
      employee: { $in: teamMembers.map(m => m._id) },
      date: { $gte: today, $lt: tomorrow }
    }).populate('employee');

    // Calculate statistics
    const totalTeamMembers = teamMembers.length;
    const presentToday = todayAttendance.filter(a => 
      a.status === 'present' || a.status === 'wfh'
    ).length;
    const absentToday = todayAttendance.filter(a => a.status === 'absent').length;
    const lateToday = todayAttendance.filter(a => a.status === 'late').length;

    return res.status(200).json({
      success: true,
      data: {
        manager: {
          id: manager._id,
          name: `${manager.firstName} ${manager.lastName}`,
          position: manager.position,
          department: (manager.department as any)?.name || 'N/A'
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
            employee: `${(l.employee as any)?.firstName || ''} ${(l.employee as any)?.lastName || ''}`,
            type: l.leaveType,
            startDate: l.startDate,
            endDate: l.endDate,
            daysRequested: l.numberOfDays,
            status: l.status
          }))
        }
      }
    });
  } catch (err) {
    logger.error('Error getting dashboard stats:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Get manager's team members
 * GET /api/manager/my-team
 */
export const getMyTeam = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const { search, department, page = 1, limit = 20 } = req.query;

    const user = await User.findById(userId);
    if (!user || user.role !== 'MANAGER') {
      return res.status(403).json({ error: 'Unauthorized: Only managers can access this' });
    }

    const manager = await Employee.findOne({ email: user.email, company: user.company })
      .populate('department');
    if (!manager) {
      return res.status(404).json({ error: 'Manager employee record not found' });
    }

    let query: any = {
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

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const teamMembers = await Employee.find(query)
      .populate(['department', 'manager'])
      .skip(skip)
      .limit(parseInt(limit as string))
      .sort({ firstName: 1 });

    const total = await Employee.countDocuments(query);

    return res.status(200).json({
      success: true,
      data: teamMembers,
      pagination: {
        total,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (err) {
    logger.error('Error getting team:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Get pending approvals for manager
 * GET /api/manager/pending-approvals
 */
export const getPendingApprovals = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const { type = 'leave', status = 'pending' } = req.query;

    const user = await User.findById(userId);
    if (!user || user.role !== 'MANAGER') {
      return res.status(403).json({ error: 'Unauthorized: Only managers can access this' });
    }

    const manager = await Employee.findOne({ email: user.email, company: user.company });
    if (!manager) {
      return res.status(404).json({ error: 'Manager employee record not found' });
    }

    if (type === 'leave') {
      // Find employees who have this manager referenced on their Employee record (manager stores a User id)
      const directReports = await Employee.find({ manager: user._id, company: user.company }).select('_id');
      const directReportIds = directReports.map(d => d._id);

      // Query leave requests where either the leave.manager is the manager's Employee _id
      // OR the leave was submitted by an employee who references this manager on their Employee record
      const leaves = await LeaveRequest.find({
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
  } catch (err) {
    logger.error('Error getting pending approvals:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Approve leave request
 * POST /api/manager/approve-leave/:id
 */
export const approveLeave = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { comment } = req.body;
    const userId = req.user?._id;

    const user = await User.findById(userId);
    if (!user || user.role !== 'MANAGER') {
      return res.status(403).json({ error: 'Unauthorized: Only managers can access this' });
    }

    const leave = await LeaveRequest.findById(id);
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
  } catch (err) {
    logger.error('Error approving leave:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Reject leave request
 * POST /api/manager/reject-leave/:id
 */
export const rejectLeave = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { comment } = req.body;
    const userId = req.user?._id;

    const user = await User.findById(userId);
    if (!user || user.role !== 'MANAGER') {
      return res.status(403).json({ error: 'Unauthorized: Only managers can access this' });
    }

    const leave = await LeaveRequest.findById(id);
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
  } catch (err) {
    logger.error('Error rejecting leave:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Get team attendance for a date range
 * GET /api/manager/team-attendance
 */
export const getTeamAttendance = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;
    const { startDate, endDate, page = 1, limit = 20 } = req.query;

    const user = await User.findById(userId);
    if (!user || user.role !== 'MANAGER') {
      return res.status(403).json({ error: 'Unauthorized: Only managers can access this' });
    }

    const manager = await Employee.findOne({ email: user.email, company: user.company });
    if (!manager) {
      return res.status(404).json({ error: 'Manager employee record not found' });
    }

    // Get team members
    const teamMembers = await Employee.find({
      $or: [
        { manager: manager._id },
        { department: { $in: manager.department ? [manager.department] : [] } }
      ],
      company: user.company,
      isArchived: false
    });

    const query: any = {
      employee: { $in: teamMembers.map(m => m._id) },
      company: user.company
    };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate as string);
      if (endDate) {
        const end = new Date(endDate as string);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    } else {
      // Default to last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      query.date = { $gte: thirtyDaysAgo };
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const attendance = await Attendance.find(query)
      .populate('employee')
      .skip(skip)
      .limit(parseInt(limit as string))
      .sort({ date: -1 });

    const total = await Attendance.countDocuments(query);

    return res.status(200).json({
      success: true,
      data: attendance,
      pagination: {
        total,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (err) {
    logger.error('Error getting team attendance:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Get team performance metrics
 * GET /api/manager/team-performance
 */
export const getTeamPerformance = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id;

    const user = await User.findById(userId);
    if (!user || user.role !== 'MANAGER') {
      return res.status(403).json({ error: 'Unauthorized: Only managers can access this' });
    }

    const manager = await Employee.findOne({ email: user.email, company: user.company });
    if (!manager) {
      return res.status(404).json({ error: 'Manager employee record not found' });
    }

    const teamMembers = await Employee.find({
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

    const attendance = await Attendance.find({
      employee: { $in: teamMembers.map(m => m._id) },
      date: { $gte: thirtyDaysAgo },
      company: user.company
    });

    // Calculate metrics
    const performanceData = teamMembers.map(member => {
      const memberAttendance = attendance.filter(a => 
        a.employee?.toString() === member._id.toString()
      );

      const presentCount = memberAttendance.filter(a => a.status === 'present' || a.status === 'wfh').length;
      const absentCount = memberAttendance.filter(a => a.status === 'absent').length;
      const lateCount = memberAttendance.filter(a => a.status === 'late').length;

      return {
        employee: {
          id: member._id,
          name: `${member.firstName} ${member.lastName}`,
          position: member.position,
          department: (member.department as any)?.name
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
  } catch (err) {
    logger.error('Error getting team performance:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};
