"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.employeeScope = void 0;
const logger_1 = require("../utils/logger");
/**
 * Middleware to inject employeeId from JWT payload
 * and ensure employee can only access their own data
 */
const employeeScope = (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized: No user found'
            });
        }
        if (req.user.role !== 'EMPLOYEE') {
            return res.status(403).json({
                success: false,
                message: 'Forbidden: Only employees can access this endpoint'
            });
        }
        // Get employeeId from JWT payload (stored by auth middleware)
        const employeeId = req.employeeIdFromJWT;
        if (!employeeId) {
            return res.status(401).json({
                success: false,
                message: 'Employee ID not found in token'
            });
        }
        req.employeeId = employeeId;
        logger_1.logger.debug(`Employee scope applied for user: ${req.user._id}, employee: ${employeeId}`);
        next();
    }
    catch (err) {
        logger_1.logger.error(`Employee scope error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error processing employee request'
        });
    }
};
exports.employeeScope = employeeScope;
