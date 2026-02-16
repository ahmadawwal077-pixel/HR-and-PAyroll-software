import { Response } from 'express';
import Employee from '../models/Employee';
import LeaveRequest from '../models/LeaveRequest';
import Salary from '../models/Salary';
import Document from '../models/Document';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

/**
 * Get employee's own profile (read-only)
 * GET /api/employee/profile
 */
export const getMyProfile = async (req: AuthRequest, res: Response) => {
  try {
    const employeeId = (req as any).employeeId || req.user?._id;
    const company = req.user?.company;

    if (!employeeId || !company) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID or company not found in request'
      });
    }

    // Extract company ID from populated company object
    const companyId = company._id || company;

    // Fetch employee data
    const employee = await Employee.findOne({
      _id: employeeId,
      company: companyId,
      isArchived: false
    })
      .populate('department')
      .populate('manager', 'firstName lastName email position')
      .populate('documents');

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee profile not found'
      });
    }

    logger.debug(`Employee retrieved profile: ${employeeId}`);

    res.json({
      success: true,
      data: employee
    });
  } catch (err: any) {
    logger.error(`Get employee profile error: ${err.message}`);
    res.status(500).json({
      success: false,
      message: 'Error retrieving profile'
    });
  }
};

/**
 * Update employee's own profile (allowed fields only)
 * PUT /api/employee/profile
 */
export const updateMyProfile = async (req: AuthRequest, res: Response) => {
  try {
    const employeeId = (req as any).employeeId || req.user?._id;
    const company = req.user?.company;
    const updates = req.body;

    if (!employeeId || !company) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID or company not found in request'
      });
    }

    // Only allow updating certain fields
    const allowedFields = [
      'phone',
      'address',
      'city',
      'state',
      'zipCode',
      'country',
      'alternatePhone',
      'emergencyContacts',
      'maritalStatus',
      'dob',
      'profilePhoto'
    ];

    const filteredUpdates: any = {};
    allowedFields.forEach(field => {
      if (field in updates) {
        filteredUpdates[field] = updates[field];
      }
    });

    const updatedEmployee = await Employee.findOneAndUpdate(
      { _id: employeeId, company, isArchived: false },
      filteredUpdates,
      { new: true, runValidators: true }
    )
      .populate('department')
      .populate('manager', 'firstName lastName email position');

    if (!updatedEmployee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    logger.info(`Employee updated profile: ${employeeId}`);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedEmployee
    });
  } catch (err: any) {
    logger.error(`Update employee profile error: ${err.message}`);
    res.status(500).json({
      success: false,
      message: 'Error updating profile'
    });
  }
};
/**
 * Download payslip as CSV/text
 * GET /api/employee/payslips/:payslipId/download
 */
export const downloadPayslip = async (req: AuthRequest, res: Response) => {
  try {
    const employeeId = (req as any).employeeId || req.user?._id;
    const company = req.user?.company;
    const { payslipId } = req.params;

    if (!employeeId || !company) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID or company not found'
      });
    }

    // Fetch payslip
    const payslip = await Salary.findOne({
      _id: payslipId,
      employee: employeeId,
      company
    }).populate('employee', 'firstName lastName email');

    if (!payslip) {
      return res.status(404).json({
        success: false,
        message: 'Payslip not found'
      });
    }

    // Get employee details
    const employee = await Employee.findById(employeeId).populate('department');

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    // Create payslip data
    const netSalary = payslip.baseSalary + (payslip.allowances || 0) - (payslip.deductions || 0);
    const month = new Date(payslip.effectiveDate || new Date()).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long'
    });

    // Generate CSV content
    const csvContent = `PAYSLIP
Date: ${new Date().toLocaleDateString()}
Period: ${month}

EMPLOYEE INFORMATION
Name: ${employee.firstName} ${employee.lastName}
Email: ${employee.email}
Position: ${employee.position || 'N/A'}
Department: ${(employee.department as any)?.name || 'N/A'}

SALARY BREAKDOWN
Base Salary,${payslip.baseSalary.toFixed(2)}
Allowances,${(payslip.allowances || 0).toFixed(2)}
Deductions,${(payslip.deductions || 0).toFixed(2)}
Net Salary,${netSalary.toFixed(2)}
Currency,${payslip.currency || 'USD'}`;

    // Set response headers for download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="payslip-${month.replace(/ /g, '-')}.csv"`);
    res.send(csvContent);

    logger.info(`Payslip downloaded by employee: ${employeeId}`);
  } catch (err: any) {
    logger.error(`Download payslip error: ${err.message}`);
    res.status(500).json({
      success: false,
      message: 'Error downloading payslip'
    });
  }
};
/**
 * Get employee's payslips
 * GET /api/employee/payslips?limit=12&page=1
 */
export const getMyPayslips = async (req: AuthRequest, res: Response) => {
  try {
    const employeeId = (req as any).employeeId || req.user?._id;
    const company = req.user?.company;
    const { page = '1', limit = '12' } = req.query;

    if (!employeeId || !company) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID or company not found in request'
      });
    }

    const pageNum = Math.max(1, parseInt(page as string) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string) || 12));

    const payslips = await Salary.find({
      employee: employeeId,
      company
    })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .sort({ month: -1 });

    const total = await Salary.countDocuments({
      employee: employeeId,
      company
    });

    logger.debug(`Employee retrieved payslips: ${employeeId}`);

    res.json({
      success: true,
      data: payslips,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (err: any) {
    logger.error(`Get payslips error: ${err.message}`);
    res.status(500).json({
      success: false,
      message: 'Error retrieving payslips'
    });
  }
};

/**
 * Submit a leave request
 * POST /api/employee/leave
 */
export const submitLeaveRequest = async (req: AuthRequest, res: Response) => {
  try {
    const employeeId = (req as any).employeeId || req.user?._id;
    const company = req.user?.company;
    const { leaveType, startDate, endDate, numberOfDays, reason } = req.body;

    if (!employeeId || !company) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID or company not found in request'
      });
    }

    // Extract company ID from populated company object
    const companyId = company._id || company;

    logger.debug(`submitLeaveRequest - employeeId: ${employeeId}, companyId: ${companyId}`);

    // Validate input
    if (!leaveType || !startDate || !endDate || !numberOfDays) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: leaveType, startDate, endDate, numberOfDays'
      });
    }

    // Find employee to get their manager
    const employee = await Employee.findOne({
      _id: employeeId,
      company: companyId,
      isArchived: false
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    // Create leave request
    // Resolve manager to an Employee _id (employee.manager can be either User._id or Employee._id)
    let managerEmployeeId: any = undefined;
    
    if (employee.manager) {
      try {
        // First, try to see if manager is already an Employee ID (check if it exists as employee)
        const potentialManagerEmployee = await Employee.findOne({
          _id: employee.manager,
          company: companyId
        });
        
        if (potentialManagerEmployee) {
          // Manager field already points to an Employee
          managerEmployeeId = potentialManagerEmployee._id;
        } else {
          // Manager field points to a User ID, resolve it
          const managerUser = await User.findById(employee.manager);
          if (managerUser) {
            // Try to find manager employee by email
            let managerEmployee = await Employee.findOne({
              email: managerUser.email,
              company: companyId
            });
            
            if (managerEmployee) {
              managerEmployeeId = managerEmployee._id;
            } else {
              logger.warn(
                `Manager user found (${managerUser.email}) but no corresponding Employee record found in company ${companyId}`
              );
            }
          } else {
            logger.warn(`Manager user not found for user ID: ${employee.manager}`);
          }
        }
      } catch (mgrErr) {
        logger.error(`Error resolving manager employee record: ${mgrErr}`);
      }
    } else {
      logger.warn(`Employee ${employeeId} has no manager assigned`);
    }

    const leaveRequest = new LeaveRequest({
      employee: employeeId,
      manager: managerEmployeeId || undefined,
      company: companyId,
      leaveType,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      numberOfDays,
      reason,
      status: 'pending'
    });

    await leaveRequest.save();

    const logMsg = managerEmployeeId 
      ? `Leave request submitted by employee ${employeeId} with manager ${managerEmployeeId}`
      : `Leave request submitted by employee ${employeeId} (WARNING: No manager could be resolved)`;
    
    logger.info(logMsg);

    res.status(201).json({
      success: true,
      message: 'Leave request submitted successfully',
      data: leaveRequest
    });
  } catch (err: any) {
    logger.error(`Submit leave request error: ${err.message}`);
    res.status(500).json({
      success: false,
      message: 'Error submitting leave request'
    });
  }
};

/**
 * Get employee's leave requests
 * GET /api/employee/leave?status=all&limit=20&page=1
 */
export const getMyLeaveRequests = async (req: AuthRequest, res: Response) => {
  try {
    const employeeId = (req as any).employeeId || req.user?._id;
    const company = req.user?.company;
    const { status = 'all', page = '1', limit = '20' } = req.query;

    if (!employeeId || !company) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID or company not found in request'
      });
    }

    const pageNum = Math.max(1, parseInt(page as string) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string) || 20));

    const query: any = { employee: employeeId, company };
    if (status !== 'all') {
      query.status = status;
    }

    const leaves = await LeaveRequest.find(query)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .sort({ createdAt: -1 });

    const total = await LeaveRequest.countDocuments(query);

    logger.debug(`Employee retrieved leave requests: ${employeeId}`);

    res.json({
      success: true,
      data: leaves,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (err: any) {
    logger.error(`Get leave requests error: ${err.message}`);
    res.status(500).json({
      success: false,
      message: 'Error retrieving leave requests'
    });
  }
};

/**
 * Get employee's documents
 * GET /api/employee/documents?limit=20&page=1
 */
export const getMyDocuments = async (req: AuthRequest, res: Response) => {
  try {
    const employeeId = (req as any).employeeId || req.user?._id;
    const company = req.user?.company;
    const { page = '1', limit = '20' } = req.query;

    if (!employeeId || !company) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID or company not found in request'
      });
    }

    const pageNum = Math.max(1, parseInt(page as string) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string) || 20));

    const documents = await Document.find({
      employee: employeeId,
      company
    })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .sort({ createdAt: -1 });

    const total = await Document.countDocuments({
      employee: employeeId,
      company
    });

    logger.debug(`Employee retrieved documents: ${employeeId}`);

    res.json({
      success: true,
      data: documents,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (err: any) {
    logger.error(`Get documents error: ${err.message}`);
    res.status(500).json({
      success: false,
      message: 'Error retrieving documents'
    });
  }
};

/**
 * Get colleagues directory (limited fields)
 * GET /api/employee/colleagues?search=&department=&limit=50&page=1
 */
export const getColleaguesDirectory = async (req: AuthRequest, res: Response) => {
  try {
    const employeeId = (req as any).employeeId || req.user?._id;
    const company = req.user?.company;
    const { search = '', department, page = '1', limit = '50' } = req.query;

    if (!employeeId || !company) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID or company not found in request'
      });
    }

    const pageNum = Math.max(1, parseInt(page as string) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit as string) || 50));

    const query: any = { company, isArchived: false, _id: { $ne: employeeId } };

    if (search) {
      query.$or = [
        { firstName: new RegExp(search as string, 'i') },
        { lastName: new RegExp(search as string, 'i') },
        { email: new RegExp(search as string, 'i') }
      ];
    }

    if (department) {
      query.department = department;
    }

    const colleagues = await Employee.find(query)
      .select('firstName lastName email position department profilePhoto workLocation')
      .populate('department', 'name')
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .sort({ firstName: 1, lastName: 1 });

    const total = await Employee.countDocuments(query);

    logger.debug(`Employee retrieved colleagues: ${employeeId}`);

    res.json({
      success: true,
      data: colleagues,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (err: any) {
    logger.error(`Get colleagues error: ${err.message}`);
    res.status(500).json({
      success: false,
      message: 'Error retrieving colleagues'
    });
  }
};

/**
 * Upload document for employee
 * POST /api/employee/documents
 */
export const uploadDocument = async (req: AuthRequest, res: Response) => {
  try {
    const employeeId = (req as any).employeeId || req.user?._id;
    const company = req.user?.company;

    if (!employeeId || !company) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID or company not found in request'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file provided'
      });
    }

    // Create document record
    const document = new Document({
      filename: req.file.originalname,
      path: req.file.path,
      mimetype: req.file.mimetype,
      size: req.file.size,
      employee: employeeId,
      company,
      uploadedBy: req.user._id
    });

    await document.save();

    // Add document reference to employee
    await Employee.findByIdAndUpdate(employeeId, { $push: { documents: document._id } });

    logger.info(`Employee uploaded document: ${document._id}`);

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully',
      data: document
    });
  } catch (err: any) {
    logger.error(`Upload document error: ${err.message}`);
    res.status(500).json({
      success: false,
      message: 'Error uploading document'
    });
  }
};
/**
 * Upload employee's profile photo
 * POST /api/employee/profile-photo
 */
export const uploadProfilePhoto = async (req: AuthRequest, res: Response) => {
  try {
    const employeeId = (req as any).employeeId || req.user?._id;
    const company = req.user?.company;
    const file = (req as any).file;

    if (!employeeId || !company) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID or company not found'
      });
    }

    if (!file) {
      return res.status(400).json({
        success: false,
        message: 'No file provided'
      });
    }

    // Update employee with profile photo path
    const updatedEmployee = await Employee.findOneAndUpdate(
      { _id: employeeId, company, isArchived: false },
      { profilePhoto: file.path },
      { new: true, runValidators: true }
    )
      .populate('department')
      .populate('manager', 'firstName lastName email position')
      .populate('documents');

    if (!updatedEmployee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    logger.debug(`Profile photo updated for employee: ${employeeId}`);

    res.json({
      success: true,
      message: 'Profile photo uploaded successfully',
      data: updatedEmployee
    });
  } catch (err: any) {
    logger.error(`Upload profile photo error: ${err.message}`);
    res.status(500).json({
      success: false,
      message: 'Error uploading profile photo'
    });
  }
};