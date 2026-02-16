"use strict";
/**
 * Company Settings Controller
 * Manages company-wide configurations that apply to all employees
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCompanyInfo = exports.getCompanyInfo = exports.updateCompanySettings = exports.getCompanySettings = void 0;
const Company_1 = __importDefault(require("../models/Company"));
const logger_1 = require("../utils/logger");
/**
 * Get company settings
 * GET /api/company/settings
 */
const getCompanySettings = async (req, res) => {
    try {
        const { companyId } = req;
        const company = await Company_1.default.findById(companyId);
        if (!company) {
            return res.status(404).json({
                success: false,
                message: 'Company not found'
            });
        }
        logger_1.logger.debug(`Fetched settings for company ${companyId}`);
        res.json({
            success: true,
            data: {
                name: company.name,
                settings: company.settings,
                isActive: company.isActive
            }
        });
    }
    catch (err) {
        logger_1.logger.error(`Get company settings error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error fetching company settings',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
};
exports.getCompanySettings = getCompanySettings;
/**
 * Update company settings
 * PATCH /api/company/settings
 * Only COMPANY_ADMIN can update
 */
const updateCompanySettings = async (req, res) => {
    try {
        const { companyId } = req;
        const updates = req.body.settings || {};
        // Validate settings object
        if (typeof updates !== 'object' || Array.isArray(updates)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid settings format'
            });
        }
        // Whitelist allowed settings to update
        const allowedFields = [
            'salaryPaymentDay',
            'currency',
            'workWeekDays',
            'workHoursPerDay',
            'passwordExpiryDays',
            'sessionTimeoutMinutes',
            'twoFactorAuthRequired',
            'defaultAnnualLeaveBalance',
            'leaveApprovalRequired',
            'carryOverAllowedDays',
            'attendanceTrackingEnabled',
            'lateArrivalThresholdMinutes',
            'auditLoggingEnabled',
            'dataRetentionMonths'
        ];
        const sanitizedUpdates = {};
        for (const [key, value] of Object.entries(updates)) {
            if (!allowedFields.includes(key)) {
                logger_1.logger.warn(`Attempted to update disallowed setting: ${key}`);
                continue;
            }
            // Validate field values
            if (key === 'salaryPaymentDay' && (typeof value !== 'number' || value < 1 || value > 31)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid salaryPaymentDay: must be 1-31'
                });
            }
            if (key === 'workHoursPerDay' && (typeof value !== 'number' || value < 1 || value > 12)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid workHoursPerDay: must be 1-12'
                });
            }
            if (key === 'currency' && typeof value !== 'string') {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid currency format'
                });
            }
            if (key === 'workWeekDays' && (!Array.isArray(value) || value.length === 0)) {
                return res.status(400).json({
                    success: false,
                    message: 'workWeekDays must be non-empty array'
                });
            }
            if (typeof value === 'boolean' || typeof value === 'number' || typeof value === 'string' || Array.isArray(value)) {
                sanitizedUpdates[key] = value;
            }
        }
        const company = await Company_1.default.findByIdAndUpdate(companyId, { $set: { 'settings': { ...sanitizedUpdates } } }, { new: true, runValidators: true });
        if (!company) {
            return res.status(404).json({
                success: false,
                message: 'Company not found'
            });
        }
        logger_1.logger.info(`Company settings updated for ${companyId}`, {
            updatedFields: Object.keys(sanitizedUpdates)
        });
        res.json({
            success: true,
            message: 'Company settings updated successfully',
            data: {
                name: company.name,
                settings: company.settings
            }
        });
    }
    catch (err) {
        logger_1.logger.error(`Update company settings error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error updating company settings',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
};
exports.updateCompanySettings = updateCompanySettings;
/**
 * Get company info (public details)
 * GET /api/company/info
 */
const getCompanyInfo = async (req, res) => {
    try {
        const { companyId } = req;
        const company = await Company_1.default.findById(companyId).select('name email phone website address city state country zipCode registrationNumber isActive');
        if (!company) {
            return res.status(404).json({
                success: false,
                message: 'Company not found'
            });
        }
        res.json({
            success: true,
            data: company
        });
    }
    catch (err) {
        logger_1.logger.error(`Get company info error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error fetching company info',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
};
exports.getCompanyInfo = getCompanyInfo;
/**
 * Update company basic info (name, email, phone, etc.)
 * PATCH /api/company/info
 * Only COMPANY_ADMIN can update
 */
const updateCompanyInfo = async (req, res) => {
    try {
        const { companyId } = req;
        const { name, email, phone, website, address, city, state, country, zipCode } = req.body;
        const updates = {};
        if (name !== undefined && typeof name === 'string' && name.trim()) {
            updates.name = name.trim();
        }
        if (email !== undefined && typeof email === 'string') {
            updates.email = email.toLowerCase().trim();
        }
        if (phone !== undefined)
            updates.phone = phone;
        if (website !== undefined)
            updates.website = website;
        if (address !== undefined)
            updates.address = address;
        if (city !== undefined)
            updates.city = city;
        if (state !== undefined)
            updates.state = state;
        if (country !== undefined)
            updates.country = country;
        if (zipCode !== undefined)
            updates.zipCode = zipCode;
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No valid fields to update'
            });
        }
        const company = await Company_1.default.findByIdAndUpdate(companyId, updates, { new: true, runValidators: true });
        if (!company) {
            return res.status(404).json({
                success: false,
                message: 'Company not found'
            });
        }
        logger_1.logger.info(`Company info updated for ${companyId}`);
        res.json({
            success: true,
            message: 'Company info updated successfully',
            data: company
        });
    }
    catch (err) {
        logger_1.logger.error(`Update company info error: ${err.message}`);
        res.status(500).json({
            success: false,
            message: 'Error updating company info',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
};
exports.updateCompanyInfo = updateCompanyInfo;
