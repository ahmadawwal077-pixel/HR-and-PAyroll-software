/**
 * Multi-Tenancy Middleware
 * Ensures all requests operate within a single company context
 * Prevents cross-company data access
 */

import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export interface TenantRequest extends Request {
  user?: any;
  company?: any;
  companyId?: string;
  token?: string;
}

/**
 * Middleware to attach company context from authenticated user
 * Must be used AFTER authenticate middleware
 * 
 * Adds to request:
 * - req.company: Company object from user.company
 * - req.companyId: Company ID string for query filters
 */
export const attachTenantContext = (req: TenantRequest, res: Response, next: NextFunction) => {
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
      logger.error(`User ${req.user._id} has no company assigned`);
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

    logger.debug(`Tenant context attached: company=${companyId}`);
    next();
  } catch (err: any) {
    logger.error(`Multi-tenancy middleware error: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Internal server error in tenant context'
    });
  }
};

/**
 * Ensure user can only access resources in their company
 * Validates that a provided resourceCompanyId matches user's company
 */
export const validateTenantAccess = (resourceCompanyId: any, userCompanyId: any): boolean => {
  // Convert both to strings for comparison
  const resourceId = resourceCompanyId?.toString();
  const userId = userCompanyId?.toString();

  if (!resourceId || !userId) {
    return false;
  }

  const isValid = resourceId === userId;

  if (!isValid) {
    logger.warn(`Tenant access violation attempt: resource=${resourceId}, user=${userId}`);
  }

  return isValid;
};

/**
 * Higher-order function to check company ownership of a resource
 * Use in controllers when retrieving single resources
 * 
 * Example:
 * const employee = await Employee.findById(id);
 * authorize(employee.company, req.companyId);
 */
export const authorizeCompanyAccess = (resourceCompanyId: any, requestCompanyId: string): void => {
  if (!validateTenantAccess(resourceCompanyId, requestCompanyId)) {
    throw new Error('ACCESS_DENIED_CROSS_COMPANY');
  }
};

/**
 * Query filter helper for single document queries
 * Returns MongoDB filter object for company isolation
 */
export const getCompanyFilter = (companyId: string) => ({
  company: companyId
});

/**
 * Query filter helper for list queries
 * Extends provided filter with company constraint
 */
export const extendWithCompanyFilter = (filter: any = {}, companyId: string) => {
  return {
    ...filter,
    company: companyId
  };
};
