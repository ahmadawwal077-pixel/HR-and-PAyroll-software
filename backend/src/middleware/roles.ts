import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { logger } from '../utils/logger';

/**
 * Authorization middleware
 * Checks if user's role is in the allowed list
 */
export const authorize = (allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      // Check if user is authenticated
      if (!req.user) {
        logger.warn('Authorization check failed: no user');
        return res.status(401).json({
          success: false,
          message: 'Not authenticated'
        });
      }

      // Check if user's role is authorized
      if (!allowedRoles.includes(req.user.role)) {
        logger.warn(`Authorization failed: user ${req.user._id} with role ${req.user.role} denied access to roles: ${allowedRoles.join(', ')}`);
        return res.status(403).json({
          success: false,
          message: `Insufficient permissions. Required role(s): ${allowedRoles.join(', ')}`
        });
      }

      // User is authorized, proceed
      next();
    } catch (err: any) {
      logger.error(`Authorization middleware error: ${err.message}`);
      res.status(500).json({
        success: false,
        message: 'Authorization error'
      });
    }
  };
};
