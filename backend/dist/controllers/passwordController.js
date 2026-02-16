"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.changePassword = exports.resetPassword = exports.requestPasswordReset = void 0;
const crypto_1 = __importDefault(require("crypto"));
const nodemailer_1 = __importDefault(require("nodemailer"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const User_1 = __importDefault(require("../models/User"));
const logger_1 = require("../utils/logger");
// Email transporter - configured from environment variables
const createTransporter = () => {
    // If EMAIL_USER is not set, use a test account (for development)
    if (!process.env.EMAIL_USER) {
        logger_1.logger.warn('Email credentials not configured. Using test/simulation mode.');
        // Return null to indicate test mode
        return null;
    }
    return nodemailer_1.default.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: Number(process.env.EMAIL_PORT) || 587,
        secure: process.env.EMAIL_SECURE === 'true' || false, // true for 465, false for other ports
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });
};
const transporter = createTransporter();
/**
 * Simulate sending email by logging to console/file
 * Used in development when SMTP is not configured
 */
const simulateEmailSend = (to, subject, text, html) => {
    logger_1.logger.info(`[EMAIL SIMULATION] To: ${to}`);
    logger_1.logger.info(`[EMAIL SIMULATION] Subject: ${subject}`);
    logger_1.logger.info(`[EMAIL SIMULATION] Text: ${text}`);
    if (html) {
        logger_1.logger.debug(`[EMAIL SIMULATION] HTML: ${html}`);
    }
    // Also print to console for easy viewing in development
    console.log('\n' + '='.repeat(60));
    console.log('📧 EMAIL SIMULATION');
    console.log('='.repeat(60));
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log('-'.repeat(60));
    console.log(text);
    console.log('='.repeat(60) + '\n');
};
/**
 * Request password reset
 * Generates reset token and sends email (or simulates)
 */
const requestPasswordReset = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }
        // Find user by email
        const user = await User_1.default.findOne({ email });
        if (!user) {
            // Don't reveal if email exists (security best practice)
            logger_1.logger.warn(`Password reset requested for non-existent email: ${email}`);
            return res.status(200).json({
                success: true,
                message: 'If email exists, password reset link has been sent'
            });
        }
        // Generate secure reset token
        const resetToken = crypto_1.default.randomBytes(32).toString('hex');
        const hashedToken = crypto_1.default.createHash('sha256').update(resetToken).digest('hex');
        // Save hashed token to user (never store plain tokens)
        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = new Date(Date.now() + 3600000); // 1 hour expiry
        await user.save();
        logger_1.logger.info(`Password reset token generated for user: ${user._id}`);
        // Construct reset URL
        const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`;
        // Email content
        const mailOptions = {
            from: process.env.EMAIL_FROM || 'noreply@hrpayroll.com',
            to: user.email,
            subject: 'Password Reset Request - HR Payroll System',
            text: `Hello ${user.name},\n\nYou requested a password reset for your HR Payroll account.\n\nClick the link below to reset your password (valid for 1 hour):\n${resetUrl}\n\nIf you did not request this, ignore this email.\n\nBest regards,\nHR Payroll Team`,
            html: `
        <html>
          <body style="font-family: Arial, sans-serif; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
              <h2>Password Reset Request</h2>
              <p>Hello <strong>${user.name}</strong>,</p>
              <p>You requested a password reset for your HR Payroll account.</p>
              <p>Click the button below to reset your password (valid for 1 hour):</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${resetUrl}" style="background-color: #4CAF50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 4px;">Reset Password</a>
              </div>
              <p>Or copy this link: <a href="${resetUrl}">${resetUrl}</a></p>
              <p style="color: #999; font-size: 12px;">If you did not request this, please ignore this email.</p>
              <hr style="border: none; border-top: 1px solid #ddd; margin-top: 30px;">
              <p style="color: #999; font-size: 12px;">HR Payroll System © 2026</p>
            </div>
          </body>
        </html>
      `
        };
        // Send email (or simulate)
        if (transporter) {
            try {
                await transporter.sendMail(mailOptions);
                logger_1.logger.info(`Password reset email sent to: ${user.email}`);
            }
            catch (emailError) {
                logger_1.logger.error(`Email send error: ${emailError.message}. Simulating instead.`);
                simulateEmailSend(mailOptions.to, mailOptions.subject, mailOptions.text, mailOptions.html);
            }
        }
        else {
            // Simulate email in development
            simulateEmailSend(mailOptions.to, mailOptions.subject, mailOptions.text, mailOptions.html);
        }
        res.status(200).json({
            success: true,
            message: 'Password reset link has been sent to your email',
            // In development only, return reset URL for testing
            ...(process.env.NODE_ENV === 'development' && { resetUrl })
        });
    }
    catch (err) {
        logger_1.logger.error(`Password reset request error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error processing password reset request'
        });
    }
};
exports.requestPasswordReset = requestPasswordReset;
/**
 * Reset password using token
 * Validates token and updates password
 */
const resetPassword = async (req, res) => {
    try {
        const { email, token, password, confirmPassword } = req.body;
        // Validation
        if (!email || !token || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email, token, and password are required'
            });
        }
        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Passwords do not match'
            });
        }
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters'
            });
        }
        // Hash the token to match what's stored in DB
        const hashedToken = crypto_1.default.createHash('sha256').update(token).digest('hex');
        // Find user with valid reset token
        const user = await User_1.default.findOne({
            email,
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: new Date() }
        });
        if (!user) {
            logger_1.logger.warn(`Invalid or expired password reset attempt for: ${email}`);
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset token'
            });
        }
        // Update password
        user.password = await bcryptjs_1.default.hash(password, 10);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        user.passwordChangedAt = new Date();
        await user.save();
        // Blacklist all existing tokens for this user to force re-login
        // In production with Redis, you'd blacklist all tokens for this user
        logger_1.logger.info(`Password reset successful for user: ${user._id}`);
        res.json({
            success: true,
            message: 'Password has been reset successfully. Please login with your new password.'
        });
    }
    catch (err) {
        logger_1.logger.error(`Password reset error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error processing password reset'
        });
    }
};
exports.resetPassword = resetPassword;
/**
 * Change password (authenticated user)
 * User must provide current password to change it
 */
const changePassword = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Not authenticated'
            });
        }
        const { currentPassword, newPassword, confirmPassword } = req.body;
        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }
        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'New passwords do not match'
            });
        }
        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'New password must be at least 6 characters'
            });
        }
        // Verify current password
        const isValid = await bcryptjs_1.default.compare(currentPassword, req.user.password);
        if (!isValid) {
            logger_1.logger.warn(`Invalid password change attempt for user: ${req.user._id}`);
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }
        // Check if new password is same as old
        const isSamePassword = await bcryptjs_1.default.compare(newPassword, req.user.password);
        if (isSamePassword) {
            return res.status(400).json({
                success: false,
                message: 'New password must be different from current password'
            });
        }
        // Update password
        req.user.password = await bcryptjs_1.default.hash(newPassword, 10);
        req.user.passwordChangedAt = new Date();
        await req.user.save();
        logger_1.logger.info(`Password changed for user: ${req.user._id}`);
        res.json({
            success: true,
            message: 'Password changed successfully'
        });
    }
    catch (err) {
        logger_1.logger.error(`Change password error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error changing password'
        });
    }
};
exports.changePassword = changePassword;
