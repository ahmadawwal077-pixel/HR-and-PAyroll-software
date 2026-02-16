"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDepartmentHeads = exports.importEmployeesCsv = exports.uploadDocument = exports.deleteEmployee = exports.updateEmployee = exports.getEmployee = exports.listEmployees = exports.createEmployee = void 0;
const csv_parser_1 = __importDefault(require("csv-parser"));
const fs_1 = __importDefault(require("fs"));
const Employee_1 = __importDefault(require("../models/Employee"));
const Document_1 = __importDefault(require("../models/Document"));
const Department_1 = __importDefault(require("../models/Department"));
const logger_1 = require("../utils/logger");
/**
 * Create a new employee
 * POST /api/employees
 * Required: firstName, lastName, email, employeeId
 * Optional: phone, position, department, manager, etc.
 */
const createEmployee = async (req, res) => {
    try {
        const { firstName, lastName, email, employeeId, phone, position, department, manager, employmentType, startDate, emergencyContacts, ...otherFields } = req.body;
        // Validation
        if (!firstName || !lastName || !email || !employeeId) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: firstName, lastName, email, employeeId'
            });
        }
        // Get company from authenticated user
        const company = req.user.company;
        // Check if employee ID already exists in this company
        const existingId = await Employee_1.default.findOne({ employeeId, company });
        if (existingId) {
            return res.status(409).json({
                success: false,
                message: `Employee ID '${employeeId}' already exists in this company`
            });
        }
        // Check if email already exists in this company
        const existingEmail = await Employee_1.default.findOne({ email, company });
        if (existingEmail) {
            return res.status(409).json({
                success: false,
                message: `Email '${email}' already registered in this company`
            });
        }
        // Validate department exists if provided
        if (department) {
            const dept = await Department_1.default.findOne({ _id: department, company });
            if (!dept) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid department ID'
                });
            }
        }
        // Validate manager exists if provided
        if (manager) {
            const mgr = await Employee_1.default.findOne({ _id: manager, company });
            if (!mgr) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid manager ID'
                });
            }
        }
        // Create employee
        const employeeData = {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.toLowerCase().trim(),
            employeeId: employeeId.trim(),
            phone: phone?.trim(),
            position: position?.trim(),
            department,
            manager,
            employmentType: employmentType || 'FULL_TIME',
            startDate: startDate || new Date(),
            emergencyContacts: emergencyContacts || [],
            company,
            isArchived: false,
            ...otherFields
        };
        const employee = new Employee_1.default(employeeData);
        await employee.save();
        // Populate references
        await employee.populate(['department', 'manager']);
        logger_1.logger.info(`Employee created: ${employee._id} (${employee.fullName}) in company ${company}`);
        res.status(201).json({
            success: true,
            message: 'Employee created successfully',
            data: employee
        });
    }
    catch (err) {
        logger_1.logger.error(`Create employee error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error creating employee',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
};
exports.createEmployee = createEmployee;
/**
 * List employees with search, filter, and pagination
 * GET /api/employees?q=search&department=id&employmentType=FULL_TIME&page=1&limit=20
 */
const listEmployees = async (req, res) => {
    try {
        const { q, department, employmentType, page = '1', limit = '20' } = req.query;
        const company = req.user.company;
        const pageNum = Math.max(1, parseInt(page) || 1);
        const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 20));
        // Build filter
        const filter = { company, isArchived: false };
        // Search across multiple fields
        if (q) {
            filter.$or = [
                { firstName: new RegExp(q, 'i') },
                { lastName: new RegExp(q, 'i') },
                { email: new RegExp(q, 'i') },
                { employeeId: new RegExp(q, 'i') },
                { position: new RegExp(q, 'i') }
            ];
        }
        // Filter by department
        if (department) {
            filter.department = department;
        }
        // Filter by employment type
        if (employmentType) {
            filter.employmentType = employmentType;
        }
        // Get total count
        const total = await Employee_1.default.countDocuments(filter);
        // Get paginated results
        const employees = await Employee_1.default.find(filter)
            .skip((pageNum - 1) * limitNum)
            .limit(limitNum)
            .populate('department')
            .populate('manager')
            .sort({ createdAt: -1 });
        logger_1.logger.debug(`Listed ${employees.length} employees from ${total} total`);
        res.json({
            success: true,
            data: employees,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(total / limitNum),
                hasMore: pageNum * limitNum < total
            }
        });
    }
    catch (err) {
        logger_1.logger.error(`List employees error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error listing employees',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
};
exports.listEmployees = listEmployees;
/**
 * Get single employee by ID
 * GET /api/employees/:id
 */
const getEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const employee = await Employee_1.default.findOne({ _id: id, company })
            .populate('department')
            .populate('manager')
            .populate('documents')
            .populate('reportsTo');
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }
        // If employee is archived, only COMPANY_ADMIN can view
        if (employee.isArchived && req.user.role !== 'COMPANY_ADMIN') {
            return res.status(403).json({
                success: false,
                message: 'Cannot access archived employee'
            });
        }
        logger_1.logger.debug(`Retrieved employee: ${employee._id}`);
        res.json({
            success: true,
            data: employee
        });
    }
    catch (err) {
        logger_1.logger.error(`Get employee error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error retrieving employee',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
};
exports.getEmployee = getEmployee;
/**
 * Update employee information
 * PUT /api/employees/:id
 * Can update: firstName, lastName, phone, position, department, startDate, etc.
 */
const updateEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const company = req.user.company;
        // Managers are not allowed to update employee profiles
        if (req.user.role === 'MANAGER') {
            return res.status(403).json({
                success: false,
                message: 'Unauthorized: Managers cannot edit employee profiles'
            });
        }
        // Fields that cannot be changed once set
        const immutableFields = ['employeeId', 'company', 'isArchived'];
        // Remove immutable fields from updates
        immutableFields.forEach(field => delete updates[field]);
        // Trim string fields
        const stringFields = ['firstName', 'lastName', 'email', 'phone', 'position', 'address'];
        stringFields.forEach(field => {
            if (updates[field] && typeof updates[field] === 'string') {
                updates[field] = updates[field].trim();
            }
        });
        // Validate department if being updated
        if (updates.department) {
            const dept = await Department_1.default.findOne({ _id: updates.department, company });
            if (!dept) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid department ID'
                });
            }
        }
        // Validate manager if being updated
        if (updates.manager) {
            const mgr = await Employee_1.default.findOne({ _id: updates.manager, company });
            if (!mgr) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid manager ID'
                });
            }
        }
        // Check that employee exists and belongs to company
        const employee = await Employee_1.default.findOne({ _id: id, company });
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }
        // Don't allow updating email to one that already exists
        if (updates.email && updates.email !== employee.email) {
            const existingEmail = await Employee_1.default.findOne({
                email: updates.email,
                company,
                _id: { $ne: id }
            });
            if (existingEmail) {
                return res.status(409).json({
                    success: false,
                    message: `Email '${updates.email}' already registered in this company`
                });
            }
        }
        // Perform update
        const updatedEmployee = await Employee_1.default.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true
        })
            .populate('department')
            .populate('manager');
        logger_1.logger.info(`Employee updated: ${id} by user ${req.user._id}`);
        res.json({
            success: true,
            message: 'Employee updated successfully',
            data: updatedEmployee
        });
    }
    catch (err) {
        logger_1.logger.error(`Update employee error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error updating employee',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
};
exports.updateEmployee = updateEmployee;
/**
 * Soft delete employee (archive)
 * DELETE /api/employees/:id
 * Sets isArchived to true instead of actually deleting
 */
const deleteEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        // Managers are not allowed to archive/delete employee profiles
        if (req.user.role === 'MANAGER') {
            return res.status(403).json({
                success: false,
                message: 'Unauthorized: Managers cannot delete employee profiles'
            });
        }
        // Verify employee exists
        const employee = await Employee_1.default.findOne({ _id: id, company });
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }
        // Soft delete (archive)
        if (employee.isArchived) {
            return res.status(400).json({
                success: false,
                message: 'Employee is already archived'
            });
        }
        // Set archived flag and end date
        employee.isArchived = true;
        employee.endDate = new Date();
        await employee.save();
        logger_1.logger.info(`Employee archived: ${id} by user ${req.user._id}`);
        res.json({
            success: true,
            message: 'Employee archived successfully'
        });
    }
    catch (err) {
        logger_1.logger.error(`Delete employee error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error deleting employee',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
};
exports.deleteEmployee = deleteEmployee;
/**
 * Upload document for employee
 * POST /api/employees/:id/documents
 */
const uploadDocument = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file provided'
            });
        }
        // Verify employee exists
        const employee = await Employee_1.default.findOne({ _id: id, company });
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }
        // Create document record
        const document = new Document_1.default({
            filename: req.file.originalname,
            path: req.file.path,
            mimetype: req.file.mimetype,
            size: req.file.size,
            employee: id,
            company,
            uploadedBy: req.user._id
        });
        await document.save();
        // Add document reference to employee
        await Employee_1.default.findByIdAndUpdate(id, { $push: { documents: document._id } });
        logger_1.logger.info(`Document uploaded: ${document._id} for employee ${id}`);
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
            message: 'Error uploading document',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
};
exports.uploadDocument = uploadDocument;
/**
 * Bulk import employees from CSV file
 * POST /api/employees/import/csv
 *
 * Expected CSV columns (at least one naming variation):
 * firstName/first_name, lastName/last_name, email, employeeId/employee_id,
 * phone, position, department, startDate, employmentType
 */
const importEmployeesCsv = async (req, res) => {
    try {
        if (!req.file || !req.file.path) {
            return res.status(400).json({
                success: false,
                message: 'CSV file is required'
            });
        }
        const company = req.user.company;
        const filePath = req.file.path;
        const results = [];
        const errors = [];
        let rowNumber = 1;
        // Parse CSV file
        const parsePromise = new Promise((resolve, reject) => {
            fs_1.default.createReadStream(filePath)
                .pipe((0, csv_parser_1.default)())
                .on('data', (data) => {
                rowNumber++;
                results.push(data);
            })
                .on('error', reject)
                .on('end', resolve);
        });
        await parsePromise;
        if (results.length === 0) {
            fs_1.default.unlinkSync(filePath);
            return res.status(400).json({
                success: false,
                message: 'CSV file is empty'
            });
        }
        logger_1.logger.info(`Importing ${results.length} employees from CSV`);
        // Process each row
        const createdEmployees = [];
        const failedRows = [];
        for (let i = 0; i < results.length; i++) {
            const row = results[i];
            const rowNum = i + 2; // Account for header row
            try {
                // Extract and normalize fields
                const firstName = row.firstName || row.first_name || row.First_Name || '';
                const lastName = row.lastName || row.last_name || row.Last_Name || '';
                const email = row.email || row.Email || '';
                const employeeId = row.employeeId || row.employee_id || row.Employee_ID || '';
                const phone = row.phone || row.Phone || '';
                const position = row.position || row.Position || '';
                const departmentId = row.department || row.Department || '';
                const startDate = row.startDate || row.start_date || row.Start_Date || new Date();
                const employmentType = row.employmentType || row.employment_type || row.Employment_Type || 'FULL_TIME';
                // Validate required fields
                if (!firstName || !lastName || !email || !employeeId) {
                    failedRows.push({
                        row: rowNum,
                        error: 'Missing required fields: firstName, lastName, email, employeeId'
                    });
                    continue;
                }
                // Check for duplicates in this import
                const alreadyCreated = createdEmployees.some(emp => emp.employeeId === employeeId || emp.email === email);
                if (alreadyCreated) {
                    failedRows.push({
                        row: rowNum,
                        error: 'Duplicate in this import'
                    });
                    continue;
                }
                // Check for existing employees
                const existing = await Employee_1.default.findOne({
                    $or: [{ employeeId, company }, { email, company }]
                });
                if (existing) {
                    failedRows.push({
                        row: rowNum,
                        error: `Employee ID or email already exists`
                    });
                    continue;
                }
                // Validate department if provided
                let deptId = undefined;
                if (departmentId) {
                    const dept = await Department_1.default.findOne({
                        $or: [{ _id: departmentId }, { name: departmentId }],
                        company
                    });
                    if (dept) {
                        deptId = dept._id;
                    }
                }
                // Create employee
                const employee = new Employee_1.default({
                    firstName: firstName.trim(),
                    lastName: lastName.trim(),
                    email: email.toLowerCase().trim(),
                    employeeId: employeeId.trim(),
                    phone: phone?.trim(),
                    position: position?.trim(),
                    department: deptId,
                    startDate: new Date(startDate),
                    employmentType: employmentType.toUpperCase(),
                    company,
                    isArchived: false
                });
                await employee.save();
                createdEmployees.push(employee);
            }
            catch (rowErr) {
                failedRows.push({
                    row: rowNum,
                    error: rowErr.message
                });
            }
        }
        // Clean up temp file
        try {
            fs_1.default.unlinkSync(filePath);
        }
        catch (e) {
            logger_1.logger.warn('Could not delete temp CSV file');
        }
        logger_1.logger.info(`CSV import complete: ${createdEmployees.length} created, ${failedRows.length} failed`);
        res.json({
            success: true,
            message: `Import complete: ${createdEmployees.length} employees created`,
            data: {
                imported: createdEmployees.length,
                failed: failedRows.length,
                total: results.length,
                failedRows: failedRows.length > 0 ? failedRows : undefined
            }
        });
    }
    catch (err) {
        // Clean up temp file on error
        if (req.file && req.file.path) {
            try {
                fs_1.default.unlinkSync(req.file.path);
            }
            catch (e) {
                logger_1.logger.warn('Could not delete temp CSV file on error');
            }
        }
        logger_1.logger.error(`Import CSV error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error importing employees',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
};
exports.importEmployeesCsv = importEmployeesCsv;
/**
 * Get all department heads (from all companies for admin, or user's company for others)
 * GET /api/employees/department-heads
 */
const getDepartmentHeads = async (req, res) => {
    try {
        let filter = { isDepartmentHead: true, isArchived: false };
        // Super admin can see all department heads across companies
        // Regular users only see their own company's heads
        if (req.user.role !== 'SUPER_ADMIN') {
            filter.company = req.user.company;
        }
        const heads = await Employee_1.default.find(filter)
            .populate('department')
            .populate('company', 'name')
            .sort({ 'company': 1, 'department': 1 });
        logger_1.logger.debug(`Retrieved ${heads.length} department heads`);
        res.json({
            success: true,
            data: heads
        });
    }
    catch (err) {
        logger_1.logger.error(`Get department heads error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error retrieving department heads',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
};
exports.getDepartmentHeads = getDepartmentHeads;
