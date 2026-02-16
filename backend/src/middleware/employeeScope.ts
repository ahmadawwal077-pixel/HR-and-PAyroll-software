import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { logger } from '../utils/logger';

/**
 * Middleware to inject employeeId from JWT payload
 * and ensure employee can only access their own data
 */
export const employeeScope = (req: AuthRequest, res: Response, next: NextFunction) => {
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
    const employeeId = (req as any).employeeIdFromJWT;
    
    if (!employeeId) {
      return res.status(401).json({
        success: false,
        message: 'Employee ID not found in token'
      });
    }
    
    (req as any).employeeId = employeeId;

    logger.debug(`Employee scope applied for user: ${req.user._id}, employee: ${employeeId}`);
    next();
  } catch (err: any) {
    logger.error(`Employee scope error: ${err.message}`);
    res.status(500).json({
      success: false,
      message: 'Error processing employee request'
    });
  }
};
