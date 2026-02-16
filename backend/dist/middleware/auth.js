"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateOptional = exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = __importDefault(require("../models/User"));
const tokenBlacklist_1 = require("../services/tokenBlacklist");
const logger_1 = require("../utils/logger");
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
/**
 * Authenticate middleware
 * Verifies JWT token, loads user, checks token blacklist, validates company_id
 */
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        // Check if authorization header exists
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            logger_1.logger.warn('Missing or invalid authorization header');
            return res.status(401).json({
                success: false,
                message: 'No authentication token provided'
            });
        }
        const token = authHeader.split(' ')[1];
        // Check if token is blacklisted (logged out)
        if (tokenBlacklist_1.tokenBlacklist.isBlacklisted(token)) {
            logger_1.logger.warn('Attempt to use blacklisted token');
            return res.status(401).json({
                success: false,
                message: 'Token has been revoked. Please login again.'
            });
        }
        // Verify token signature and expiry
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        // Check if payload has required fields
        if (!decoded.id || !decoded.company) {
            logger_1.logger.warn('Invalid token payload');
            return res.status(401).json({
                success: false,
                message: 'Invalid token format'
            });
        }
        // Fetch user from database
        const user = await User_1.default.findById(decoded.id).populate('company');
        if (!user) {
            logger_1.logger.warn(`User not found for token: ${decoded.id}`);
            return res.status(401).json({
                success: false,
                message: 'User not found'
            });
        }
        // Check if user is active
        if (!user.isActive) {
            logger_1.logger.warn(`Inactive user attempted access: ${user._id}`);
            return res.status(403).json({
                success: false,
                message: 'User account is inactive'
            });
        }
        // IMPORTANT: Verify company_id from token matches user's company
        // This prevents token hijacking across companies in multi-tenant system
        if (decoded.company !== user.company._id.toString()) {
            logger_1.logger.error(`Company mismatch for user ${user._id}: token=${decoded.company}, user=${user.company._id}`);
            return res.status(403).json({
                success: false,
                message: 'Company access violation'
            });
        }
        // Token verification passed, attach user to request
        req.user = user;
        req.token = token;
        // Attach employeeId from JWT for employee self-service endpoints
        req.employeeIdFromJWT = decoded.employeeId;
        logger_1.logger.debug(`User authenticated: ${user._id} from company ${user.company._id}`);
        next();
    }
    catch (err) {
        // Handle JWT verification errors
        if (err.name === 'JsonWebTokenError') {
            logger_1.logger.warn(`JWT verification error: ${err.message}`);
            return res.status(401).json({
                success: false,
                message: 'Invalid token'
            });
        }
        if (err.name === 'TokenExpiredError') {
            logger_1.logger.warn('Token expired');
            return res.status(401).json({
                success: false,
                message: 'Token has expired. Please login again.'
            });
        }
        logger_1.logger.error(`Authentication error: ${err.message}`);
        return res.status(500).json({
            success: false,
            message: 'Authentication error'
        });
    }
};
exports.authenticate = authenticate;
/**
 * Optional authentication middleware
 * Does not fail if token is missing, but validates if provided
 */
const authenticateOptional = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            // No token provided, allow access but no user context
            return next();
        }
        const token = authHeader.split(' ')[1];
        // Check blacklist
        if (tokenBlacklist_1.tokenBlacklist.isBlacklisted(token)) {
            return res.status(401).json({
                success: false,
                message: 'Token has been revoked'
            });
        }
        // Verify token
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        const user = await User_1.default.findById(decoded.id).populate('company');
        if (user && user.isActive) {
            // Company check
            if (decoded.company === user.company._id.toString()) {
                req.user = user;
                req.token = token;
            }
        }
        next();
    }
    catch (err) {
        // Log error but don't block request
        logger_1.logger.warn(`Optional auth failed: ${err.message}`);
        next();
    }
};
exports.authenticateOptional = authenticateOptional;
