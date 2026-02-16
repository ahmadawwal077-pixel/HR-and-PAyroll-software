import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { tokenBlacklist } from '../services/tokenBlacklist';
import { logger } from '../utils/logger';

export interface AuthRequest extends Request {
  user?: any;
  token?: string;
}

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

/**
 * Authenticate middleware
 * Verifies JWT token, loads user, checks token blacklist, validates company_id
 */
export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    // Check if authorization header exists
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      logger.warn('Missing or invalid authorization header');
      return res.status(401).json({
        success: false,
        message: 'No authentication token provided'
      });
    }

    const token = authHeader.split(' ')[1];

    // Check if token is blacklisted (logged out)
    if (tokenBlacklist.isBlacklisted(token)) {
      logger.warn('Attempt to use blacklisted token');
      return res.status(401).json({
        success: false,
        message: 'Token has been revoked. Please login again.'
      });
    }

    // Verify token signature and expiry
    const decoded: any = jwt.verify(token, JWT_SECRET);

    // Check if payload has required fields
    if (!decoded.id || !decoded.company) {
      logger.warn('Invalid token payload');
      return res.status(401).json({
        success: false,
        message: 'Invalid token format'
      });
    }

    // Fetch user from database
    const user = await User.findById(decoded.id).populate('company');

    if (!user) {
      logger.warn(`User not found for token: ${decoded.id}`);
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      logger.warn(`Inactive user attempted access: ${user._id}`);
      return res.status(403).json({
        success: false,
        message: 'User account is inactive'
      });
    }

    // IMPORTANT: Verify company_id from token matches user's company
    // This prevents token hijacking across companies in multi-tenant system
    if (decoded.company !== user.company._id.toString()) {
      logger.error(`Company mismatch for user ${user._id}: token=${decoded.company}, user=${user.company._id}`);
      return res.status(403).json({
        success: false,
        message: 'Company access violation'
      });
    }

    // Token verification passed, attach user to request
    req.user = user;
    req.token = token;
    // Attach employeeId from JWT for employee self-service endpoints
    (req as any).employeeIdFromJWT = decoded.employeeId;

    logger.debug(`User authenticated: ${user._id} from company ${user.company._id}`);
    next();
  } catch (err: any) {
    // Handle JWT verification errors
    if (err.name === 'JsonWebTokenError') {
      logger.warn(`JWT verification error: ${err.message}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }

    if (err.name === 'TokenExpiredError') {
      logger.warn('Token expired');
      return res.status(401).json({
        success: false,
        message: 'Token has expired. Please login again.'
      });
    }

    logger.error(`Authentication error: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Authentication error'
    });
  }
};

/**
 * Optional authentication middleware
 * Does not fail if token is missing, but validates if provided
 */
export const authenticateOptional = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No token provided, allow access but no user context
      return next();
    }

    const token = authHeader.split(' ')[1];

    // Check blacklist
    if (tokenBlacklist.isBlacklisted(token)) {
      return res.status(401).json({
        success: false,
        message: 'Token has been revoked'
      });
    }

    // Verify token
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).populate('company');

    if (user && user.isActive) {
      // Company check
      if (decoded.company === user.company._id.toString()) {
        req.user = user;
        req.token = token;
      }
    }

    next();
  } catch (err) {
    // Log error but don't block request
    logger.warn(`Optional auth failed: ${(err as any).message}`);
    next();
  }
};
