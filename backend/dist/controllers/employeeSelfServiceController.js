"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadProfilePhoto = exports.uploadDocument = exports.getColleaguesDirectory = exports.getMyDocuments = exports.getMyLeaveRequests = exports.submitLeaveRequest = exports.getMyPayslips = exports.downloadPayslip = exports.updateMyProfile = exports.getMyProfile = void 0;
const Employee_1 = __importDefault(require("../models/Employee"));
const LeaveRequest_1 = __importDefault(require("../models/LeaveRequest"));
const Salary_1 = __importDefault(require("../models/Salary"));
const Document_1 = __importDefault(require("../models/Document"));
const User_1 = __importDefault(require("../models/User"));
const logger_1 = require("../utils/logger");
/**
 * Get employee's own profile (read-only)
 * GET /api/employee/profile
 */
const getMyProfile = async (req, res) => {
    try {
        const employeeId = req.employeeId || req.user?._id;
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
        const employee = await Employee_1.default.findOne({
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
        logger_1.logger.debug(`Employee retrieved profile: ${employeeId}`);
        res.json({
            success: true,
            data: employee
        });
    }
    catch (err) {
        logger_1.logger.error(`Get employee profile error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error retrieving profile'
        });
    }
};
exports.getMyProfile = getMyProfile;
/**
 * Update employee's own profile (allowed fields only)
 * PUT /api/employee/profile
 */
const updateMyProfile = async (req, res) => {
    try {
        const employeeId = req.employeeId || req.user?._id;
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
        const filteredUpdates = {};
        allowedFields.forEach(field => {
            if (field in updates) {
                filteredUpdates[field] = updates[field];
            }
        });
        const updatedEmployee = await Employee_1.default.findOneAndUpdate({ _id: employeeId, company, isArchived: false }, filteredUpdates, { new: true, runValidators: true })
            .populate('department')
            .populate('manager', 'firstName lastName email position');
        if (!updatedEmployee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }
        logger_1.logger.info(`Employee updated profile: ${employeeId}`);
        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: updatedEmployee
        });
    }
    catch (err) {
        logger_1.logger.error(`Update employee profile error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error updating profile'
        });
    }
};
exports.updateMyProfile = updateMyProfile;
/**
 * Download payslip as CSV/text
 * GET /api/employee/payslips/:payslipId/download
 */
const downloadPayslip = async (req, res) => {
    try {
        const employeeId = req.employeeId || req.user?._id;
        const company = req.user?.company;
        const { payslipId } = req.params;
        if (!employeeId || !company) {
            return res.status(400).json({
                success: false,
                message: 'Employee ID or company not found'
            });
        }
        // Fetch payslip
        const payslip = await Salary_1.default.findOne({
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
        const employee = await Employee_1.default.findById(employeeId).populate('department');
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
Department: ${employee.department?.name || 'N/A'}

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
        logger_1.logger.info(`Payslip downloaded by employee: ${employeeId}`);
    }
    catch (err) {
        logger_1.logger.error(`Download payslip error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error downloading payslip'
        });
    }
};
exports.downloadPayslip = downloadPayslip;
/**
 * Get employee's payslips
 * GET /api/employee/payslips?limit=12&page=1
 */
const getMyPayslips = async (req, res) => {
    try {
        const employeeId = req.employeeId || req.user?._id;
        const company = req.user?.company;
        const { page = '1', limit = '12' } = req.query;
        if (!employeeId || !company) {
            return res.status(400).json({
                success: false,
                message: 'Employee ID or company not found in request'
            });
        }
        const pageNum = Math.max(1, parseInt(page) || 1);
        const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 12));
        const payslips = await Salary_1.default.find({
            employee: employeeId,
            company
        })
            .skip((pageNum - 1) * limitNum)
            .limit(limitNum)
            .sort({ month: -1 });
        const total = await Salary_1.default.countDocuments({
            employee: employeeId,
            company
        });
        logger_1.logger.debug(`Employee retrieved payslips: ${employeeId}`);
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
    }
    catch (err) {
        logger_1.logger.error(`Get payslips error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error retrieving payslips'
        });
    }
};
exports.getMyPayslips = getMyPayslips;
/**
 * Submit a leave request
 * POST /api/employee/leave
 */
const submitLeaveRequest = async (req, res) => {
    try {
        const employeeId = req.employeeId || req.user?._id;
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
        logger_1.logger.debug(`submitLeaveRequest - employeeId: ${employeeId}, companyId: ${companyId}`);
        // Validate input
        if (!leaveType || !startDate || !endDate || !numberOfDays) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: leaveType, startDate, endDate, numberOfDays'
            });
        }
        // Find employee to get their manager
        const employee = await Employee_1.default.findOne({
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
        let managerEmployeeId = undefined;
        if (employee.manager) {
            try {
                // First, try to see if manager is already an Employee ID (check if it exists as employee)
                const potentialManagerEmployee = await Employee_1.default.findOne({
                    _id: employee.manager,
                    company: companyId
                });
                if (potentialManagerEmployee) {
                    // Manager field already points to an Employee
                    managerEmployeeId = potentialManagerEmployee._id;
                }
                else {
                    // Manager field points to a User ID, resolve it
                    const managerUser = await User_1.default.findById(employee.manager);
                    if (managerUser) {
                        // Try to find manager employee by email
                        let managerEmployee = await Employee_1.default.findOne({
                            email: managerUser.email,
                            company: companyId
                        });
                        if (managerEmployee) {
                            managerEmployeeId = managerEmployee._id;
                        }
                        else {
                            logger_1.logger.warn(`Manager user found (${managerUser.email}) but no corresponding Employee record found in company ${companyId}`);
                        }
                    }
                    else {
                        logger_1.logger.warn(`Manager user not found for user ID: ${employee.manager}`);
                    }
                }
            }
            catch (mgrErr) {
                logger_1.logger.error(`Error resolving manager employee record: ${mgrErr}`);
            }
        }
        else {
            logger_1.logger.warn(`Employee ${employeeId} has no manager assigned`);
        }
        const leaveRequest = new LeaveRequest_1.default({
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
        logger_1.logger.info(logMsg);
        res.status(201).json({
            success: true,
            message: 'Leave request submitted successfully',
            data: leaveRequest
        });
    }
    catch (err) {
        logger_1.logger.error(`Submit leave request error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error submitting leave request'
        });
    }
};
exports.submitLeaveRequest = submitLeaveRequest;
/**
 * Get employee's leave requests
 * GET /api/employee/leave?status=all&limit=20&page=1
 */
const getMyLeaveRequests = async (req, res) => {
    try {
        const employeeId = req.employeeId || req.user?._id;
        const company = req.user?.company;
        const { status = 'all', page = '1', limit = '20' } = req.query;
        if (!employeeId || !company) {
            return res.status(400).json({
                success: false,
                message: 'Employee ID or company not found in request'
            });
        }
        const pageNum = Math.max(1, parseInt(page) || 1);
        const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 20));
        const query = { employee: employeeId, company };
        if (status !== 'all') {
            query.status = status;
        }
        const leaves = await LeaveRequest_1.default.find(query)
            .skip((pageNum - 1) * limitNum)
            .limit(limitNum)
            .sort({ createdAt: -1 });
        const total = await LeaveRequest_1.default.countDocuments(query);
        logger_1.logger.debug(`Employee retrieved leave requests: ${employeeId}`);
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
    }
    catch (err) {
        logger_1.logger.error(`Get leave requests error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error retrieving leave requests'
        });
    }
};
exports.getMyLeaveRequests = getMyLeaveRequests;
/**
 * Get employee's documents
 * GET /api/employee/documents?limit=20&page=1
 */
const getMyDocuments = async (req, res) => {
    try {
        const employeeId = req.employeeId || req.user?._id;
        const company = req.user?.company;
        const { page = '1', limit = '20' } = req.query;
        if (!employeeId || !company) {
            return res.status(400).json({
                success: false,
                message: 'Employee ID or company not found in request'
            });
        }
        const pageNum = Math.max(1, parseInt(page) || 1);
        const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 20));
        const documents = await Document_1.default.find({
            employee: employeeId,
            company
        })
            .skip((pageNum - 1) * limitNum)
            .limit(limitNum)
            .sort({ createdAt: -1 });
        const total = await Document_1.default.countDocuments({
            employee: employeeId,
            company
        });
        logger_1.logger.debug(`Employee retrieved documents: ${employeeId}`);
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
    }
    catch (err) {
        logger_1.logger.error(`Get documents error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error retrieving documents'
        });
    }
};
exports.getMyDocuments = getMyDocuments;
/**
 * Get colleagues directory (limited fields)
 * GET /api/employee/colleagues?search=&department=&limit=50&page=1
 */
const getColleaguesDirectory = async (req, res) => {
    try {
        const employeeId = req.employeeId || req.user?._id;
        const company = req.user?.company;
        const { search = '', department, page = '1', limit = '50' } = req.query;
        if (!employeeId || !company) {
            return res.status(400).json({
                success: false,
                message: 'Employee ID or company not found in request'
            });
        }
        const pageNum = Math.max(1, parseInt(page) || 1);
        const limitNum = Math.min(200, Math.max(1, parseInt(limit) || 50));
        const query = { company, isArchived: false, _id: { $ne: employeeId } };
        if (search) {
            query.$or = [
                { firstName: new RegExp(search, 'i') },
                { lastName: new RegExp(search, 'i') },
                { email: new RegExp(search, 'i') }
            ];
        }
        if (department) {
            query.department = department;
        }
        const colleagues = await Employee_1.default.find(query)
            .select('firstName lastName email position department profilePhoto workLocation')
            .populate('department', 'name')
            .skip((pageNum - 1) * limitNum)
            .limit(limitNum)
            .sort({ firstName: 1, lastName: 1 });
        const total = await Employee_1.default.countDocuments(query);
        logger_1.logger.debug(`Employee retrieved colleagues: ${employeeId}`);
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
    }
    catch (err) {
        logger_1.logger.error(`Get colleagues error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error retrieving colleagues'
        });
    }
};
exports.getColleaguesDirectory = getColleaguesDirectory;
/**
 * Upload document for employee
 * POST /api/employee/documents
 */
const uploadDocument = async (req, res) => {
    try {
        const employeeId = req.employeeId || req.user?._id;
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
        const document = new Document_1.default({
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
        await Employee_1.default.findByIdAndUpdate(employeeId, { $push: { documents: document._id } });
        logger_1.logger.info(`Employee uploaded document: ${document._id}`);
        res.status(201).json({
            success: true,
            message: 'Document uploaded successfully',
            data: document
        });
    }
    catch (err) {
        logger_1.logger.error(`Upload document error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error uploading document'
        });
    }
};
exports.uploadDocument = uploadDocument;
/**
 * Upload employee's profile photo
 * POST /api/employee/profile-photo
 */
const uploadProfilePhoto = async (req, res) => {
    try {
        const employeeId = req.employeeId || req.user?._id;
        const company = req.user?.company;
        const file = req.file;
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
        const updatedEmployee = await Employee_1.default.findOneAndUpdate({ _id: employeeId, company, isArchived: false }, { profilePhoto: file.path }, { new: true, runValidators: true })
            .populate('department')
            .populate('manager', 'firstName lastName email position')
            .populate('documents');
        if (!updatedEmployee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }
        logger_1.logger.debug(`Profile photo updated for employee: ${employeeId}`);
        res.json({
            success: true,
            message: 'Profile photo uploaded successfully',
            data: updatedEmployee
        });
    }
    catch (err) {
        logger_1.logger.error(`Upload profile photo error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error uploading profile photo'
        });
    }
};
exports.uploadProfilePhoto = uploadProfilePhoto;
