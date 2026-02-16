"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.employeeLogin = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = __importDefault(require("../models/User"));
const Employee_1 = __importDefault(require("../models/Employee"));
const logger_1 = require("../utils/logger");
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRY = '7d';
/**
 * Generate JWT token with payload
 */
const generateToken = (userId, role, company, employeeId) => {
    return jsonwebtoken_1.default.sign({
        id: userId,
        role,
        company,
        employeeId,
        iat: Math.floor(Date.now() / 1000)
    }, JWT_SECRET, { expiresIn: JWT_EXPIRY });
};
/**
 * Employee Login - Employees login with email and phone
 * POST /api/auth/employee-login
 */
const employeeLogin = async (req, res) => {
    try {
        const { email, phone } = req.body;
        // Validate input
        if (!email || !phone) {
            return res.status(400).json({
                success: false,
                message: 'Email and phone are required'
            });
        }
        // Find employee with matching credentials
        const employee = await Employee_1.default.findOne({
            email: email.toLowerCase(),
            isArchived: false
        }).populate('company').populate('department');
        if (!employee) {
            logger_1.logger.warn(`Employee login attempt with invalid email: ${email}`);
            return res.status(401).json({
                success: false,
                message: 'Invalid email or phone'
            });
        }
        // Verify phone number (plain text comparison)
        if (employee.phone !== phone) {
            logger_1.logger.warn(`Failed employee login attempt for employee: ${employee._id}`);
            return res.status(401).json({
                success: false,
                message: 'Invalid email or phone'
            });
        }
        // Check if employee has an associated company
        if (!employee.company) {
            return res.status(403).json({
                success: false,
                message: 'Employee not associated with any company'
            });
        }
        // Find or create User record for this employee
        let user = await User_1.default.findOne({
            email: email.toLowerCase(),
            company: employee.company._id
        });
        if (!user) {
            // Create new User record for employee login
            user = new User_1.default({
                email: email.toLowerCase(),
                name: `${employee.firstName} ${employee.lastName}`,
                password: await bcryptjs_1.default.hash(phone, 10), // Hash the phone as password for consistency
                role: 'EMPLOYEE',
                company: employee.company._id,
                isActive: true,
                lastLogin: new Date()
            });
            await user.save();
            logger_1.logger.info(`Created new employee user: ${user._id} for employee: ${employee._id}`);
        }
        else if (user.role !== 'EMPLOYEE' && user.role !== 'MANAGER') {
            // Update existing user to have EMPLOYEE role if it's not manager/company_admin
            user.role = 'EMPLOYEE';
            user.lastLogin = new Date();
            await user.save();
        }
        else {
            // Just update last login
            user.lastLogin = new Date();
            await user.save();
        }
        // Generate token with EMPLOYEE role
        const token = generateToken(user._id.toString(), user.role === 'MANAGER' ? 'MANAGER' : 'EMPLOYEE', employee.company._id.toString(), employee._id.toString());
        logger_1.logger.info(`Employee logged in: ${user._id} (Employee: ${employee._id})`);
        res.json({
            success: true,
            message: 'Employee login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role === 'MANAGER' ? 'MANAGER' : 'EMPLOYEE',
                company: user.company,
                employeeId: employee._id
            }
        });
    }
    catch (err) {
        logger_1.logger.error(`Employee login error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Server error during login'
        });
    }
};
exports.employeeLogin = employeeLogin;
