"use strict";
/**
 * Multi-Tenancy Middleware
 * Ensures all requests operate within a single company context
 * Prevents cross-company data access
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.extendWithCompanyFilter = exports.getCompanyFilter = exports.authorizeCompanyAccess = exports.validateTenantAccess = exports.attachTenantContext = void 0;
const logger_1 = require("../utils/logger");
/**
 * Middleware to attach company context from authenticated user
 * Must be used AFTER authenticate middleware
 *
 * Adds to request:
 * - req.company: Company object from user.company
 * - req.companyId: Company ID string for query filters
 */
const attachTenantContext = (req, res, next) => {
    try {
        // Ensure user is authenticated
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }
        // Ensure user has company assigned
        if (!req.user.company) {
            logger_1.logger.error(`User ${req.user._id} has no company assigned`);
            return res.status(403).json({
                success: false,
                message: 'User has no company context'
            });
        }
        // Get company from user (already populated by auth middleware)
        const company = req.user.company;
        const companyId = company._id?.toString() || company;
        // Attach to request for use in controllers/services
        req.company = company;
        req.companyId = companyId;
        logger_1.logger.debug(`Tenant context attached: company=${companyId}`);
        next();
    }
    catch (err) {
        logger_1.logger.error(`Multi-tenancy middleware error: ${err.message}`);
        return res.status(500).json({
            success: false,
            message: 'Internal server error in tenant context'
        });
    }
};
exports.attachTenantContext = attachTenantContext;
/**
 * Ensure user can only access resources in their company
 * Validates that a provided resourceCompanyId matches user's company
 */
const validateTenantAccess = (resourceCompanyId, userCompanyId) => {
    // Convert both to strings for comparison
    const resourceId = resourceCompanyId?.toString();
    const userId = userCompanyId?.toString();
    if (!resourceId || !userId) {
        return false;
    }
    const isValid = resourceId === userId;
    if (!isValid) {
        logger_1.logger.warn(`Tenant access violation attempt: resource=${resourceId}, user=${userId}`);
    }
    return isValid;
};
exports.validateTenantAccess = validateTenantAccess;
/**
 * Higher-order function to check company ownership of a resource
 * Use in controllers when retrieving single resources
 *
 * Example:
 * const employee = await Employee.findById(id);
 * authorize(employee.company, req.companyId);
 */
const authorizeCompanyAccess = (resourceCompanyId, requestCompanyId) => {
    if (!(0, exports.validateTenantAccess)(resourceCompanyId, requestCompanyId)) {
        throw new Error('ACCESS_DENIED_CROSS_COMPANY');
    }
};
exports.authorizeCompanyAccess = authorizeCompanyAccess;
/**
 * Query filter helper for single document queries
 * Returns MongoDB filter object for company isolation
 */
const getCompanyFilter = (companyId) => ({
    company: companyId
});
exports.getCompanyFilter = getCompanyFilter;
/**
 * Query filter helper for list queries
 * Extends provided filter with company constraint
 */
const extendWithCompanyFilter = (filter = {}, companyId) => {
    return {
        ...filter,
        company: companyId
    };
};
exports.extendWithCompanyFilter = extendWithCompanyFilter;
