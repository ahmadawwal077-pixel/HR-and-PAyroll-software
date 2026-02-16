import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Company from '../models/Company';
import Employee from '../models/Employee';
import { tokenBlacklist, TokenBlacklistType } from '../services/tokenBlacklist';
import { logger } from '../utils/logger';

interface AuthRequest extends Request {
  user?: any;
}

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRY = '7d';

/**
 * Generate JWT token with payload
 */
const generateToken = (userId: string, role: string, company: string): string => {
  return jwt.sign(
    {
      id: userId,
      role,
      company,
      iat: Math.floor(Date.now() / 1000)
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRY }
  );
};

/**
 * Register - Create new company and admin user
 */
export const register = async (req: Request, res: Response) => {
  try {
    // Support both JSON and multipart form-data (multer)
    const body = req.body || {};
    const files = (req as any).files as Record<string, Express.Multer.File[]> | undefined;

    const name = body.fullName || body.name;
    const email = body.loginEmail || body.email;
    const password = body.password;
    const companyName = body.companyName || body.companyNameInput || body.companyName;

    // Additional company fields
    const businessType = body.businessType;
    const industry = body.industry;
    const registrationNumber = body.registrationNumber;
    const country = body.country;
    const state = body.state;
    const address = body.address;
    const officialEmail = body.officialEmail || body.companyEmail;
    const officialPhone = body.officialPhone || body.companyPhone;
    const plan = body.plan || 'Free';

    // Validate input
    if (!name || !email || !password || !companyName) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: fullName, loginEmail, password, companyName'
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email format' });
    }

    // Password strength validation
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    // Check if email already exists
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    // Build company object with provided fields
    const companyData: any = {
      name: companyName,
      email: officialEmail || undefined,
      phone: officialPhone || undefined,
      address: address || undefined,
      state: state || undefined,
      country: country || undefined,
      registrationNumber: registrationNumber || undefined,
      settings: {
        currency: body.currency || 'USD',
        dateFormat: 'MM/DD/YYYY',
        timeZone: body.timeZone || 'UTC'
      },
      plan: plan
    };

    // Attach uploaded files if present
    if (files) {
      const cert = files['certificateOfIncorporation']?.[0];
      const idFile = files['validID']?.[0];
      const logo = files['companyLogo']?.[0];
      companyData.documents = {};
      if (cert) companyData.documents.certificateOfIncorporation = cert.path;
      if (idFile) companyData.documents.validID = idFile.path;
      if (logo) companyData.documents.logo = logo.path;
    }

    // Create company
    const company = new Company(companyData);
    await company.save();
    logger.info(`Company created: ${company._id}`);

    // Create admin user
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role: 'COMPANY_ADMIN',
      company: company._id,
      isActive: true
    });
    await user.save();
    logger.info(`User registered: ${user._id} for company ${company._id}`);

    // Generate token
    const token = generateToken(user._id.toString(), user.role, company._id.toString());

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        company: company._id
      }
    });
  } catch (err: any) {
    logger.error(`Registration error: ${err.message}`);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

/**
 * Login - Authenticate user and return JWT token
 */
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find user by email
    const user = await User.findOne({ email }).populate('company');
    if (!user) {
      logger.warn(`Login attempt with non-existent email: ${email}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      logger.warn(`Login attempt by inactive user: ${user._id}`);
      return res.status(403).json({
        success: false,
        message: 'Account is inactive. Contact administrator.'
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      logger.warn(`Failed login attempt for user: ${user._id}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate token
    const token = generateToken(user._id.toString(), user.role, user.company._id.toString());

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    logger.info(`User logged in: ${user._id}`);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        company: user.company._id
      }
    });
  } catch (err: any) {
    logger.error(`Login error: ${err.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

/**
 * Logout - Blacklist the JWT token
 */
export const logout = async (req: AuthRequest, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    const token = authHeader.split(' ')[1];

    // Verify token to get expiry
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const expiresAt = new Date(decoded.exp * 1000);

    // Blacklist the token
    tokenBlacklist.blacklistToken(
      token,
      expiresAt,
      TokenBlacklistType.LOGOUT,
      decoded.id
    );

    logger.info(`User logged out: ${decoded.id}`);

    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (err: any) {
    // Token might be invalid/expired, but logout should still succeed
    logger.warn(`Logout with invalid token: ${err.message}`);
    res.json({
      success: true,
      message: 'Logout successful'
    });
  }
};

/**
 * Get current user profile
 */
export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated'
      });
    }

    const user = await User.findById(req.user._id).populate('company').select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (err: any) {
    logger.error(`Get profile error: ${err.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * Manager Login - Department heads login with email and phone
 */
export const loginManager = async (req: Request, res: Response) => {
  try {
    const { email, phone } = req.body;

    // Validate input
    if (!email || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Email and phone are required'
      });
    }

    // Find employee who is a department head
    const employee = await Employee.findOne({
      email: email.toLowerCase(),
      isDepartmentHead: true
    }).populate('department').populate('company');

    if (!employee) {
      logger.warn(`Manager login attempt with invalid email: ${email}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or phone'
      });
    }

    // Verify phone number (plain text comparison)
    if (employee.phone !== phone) {
      logger.warn(`Failed manager login attempt for employee: ${employee._id}`);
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

    // Find or create User record for this manager
    let user = await User.findOne({
      email: email.toLowerCase(),
      company: employee.company._id
    });

    if (!user) {
      // Create new User record for manager login
      user = new User({
        email: email.toLowerCase(),
        name: `${employee.firstName} ${employee.lastName}`,
        password: await bcrypt.hash(phone, 10), // Hash the phone as password for consistency
        role: 'MANAGER',
        company: employee.company._id,
        isActive: true,
        lastLogin: new Date()
      });
      await user.save();
      logger.info(`Created new manager user: ${user._id} for employee: ${employee._id}`);
    } else if (user.role !== 'MANAGER') {
      // Update existing user to have MANAGER role
      user.role = 'MANAGER';
      user.lastLogin = new Date();
      await user.save();
    } else {
      // Just update last login
      user.lastLogin = new Date();
      await user.save();
    }

    // Generate token with MANAGER role
    const token = generateToken(user._id.toString(), 'MANAGER', employee.company._id.toString());

    logger.info(`Manager logged in: ${user._id} (Employee: ${employee._id})`);

    res.json({
      success: true,
      message: 'Manager login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        company: user.company
      }
    });
  } catch (err: any) {
    logger.error(`Manager login error: ${err.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};
