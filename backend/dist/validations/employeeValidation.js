"use strict";
/**
 * Employee Validation Schemas
 * Express-validator schemas for employee endpoints
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteEmployeeRules = exports.updateEmployeeByIdRules = exports.getEmployeeRules = exports.listEmployeesRules = exports.updateEmployeeRules = exports.createEmployeeRules = void 0;
const express_validator_1 = require("express-validator");
/**
 * Validation rules for creating an employee
 */
const createEmployeeRules = () => [
    (0, express_validator_1.body)('firstName')
        .trim()
        .notEmpty().withMessage('First name is required')
        .isLength({ min: 2, max: 50 }).withMessage('First name must be 2-50 characters'),
    (0, express_validator_1.body)('lastName')
        .trim()
        .notEmpty().withMessage('Last name is required')
        .isLength({ min: 2, max: 50 }).withMessage('Last name must be 2-50 characters'),
    (0, express_validator_1.body)('email')
        .trim()
        .isEmail().withMessage('Invalid email format')
        .normalizeEmail(),
    (0, express_validator_1.body)('employeeId')
        .trim()
        .notEmpty().withMessage('Employee ID is required')
        .isLength({ min: 2, max: 20 }).withMessage('Employee ID must be 2-20 characters')
        .matches(/^[A-Z0-9\-]+$/).withMessage('Employee ID must contain only uppercase letters, numbers, and hyphens'),
    (0, express_validator_1.body)('phone')
        .optional()
        .trim()
        .matches(/^[\d\s\-\+\(\)]*$/).withMessage('Invalid phone number format'),
    (0, express_validator_1.body)('position')
        .optional()
        .trim()
        .isLength({ max: 100 }).withMessage('Position must be 100 characters or less'),
    (0, express_validator_1.body)('department')
        .optional()
        .isMongoId().withMessage('Invalid department ID'),
    (0, express_validator_1.body)('manager')
        .optional()
        .isMongoId().withMessage('Invalid manager ID'),
    (0, express_validator_1.body)('employmentType')
        .optional()
        .isIn(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'TEMPORARY'])
        .withMessage('Invalid employment type'),
    (0, express_validator_1.body)('startDate')
        .optional()
        .isISO8601().withMessage('Invalid date format')
        .custom((value) => {
        if (new Date(value) > new Date()) {
            throw new Error('Start date cannot be in the future');
        }
        return true;
    }),
    (0, express_validator_1.body)('dob')
        .optional()
        .isISO8601().withMessage('Invalid date format')
        .custom((value) => {
        const age = (new Date().getFullYear() - new Date(value).getFullYear());
        if (age < 18) {
            throw new Error('Employee must be at least 18 years old');
        }
        if (age > 120) {
            throw new Error('Invalid date of birth');
        }
        return true;
    }),
    (0, express_validator_1.body)('gender')
        .optional()
        .isIn(['MALE', 'FEMALE', 'OTHER'])
        .withMessage('Invalid gender value'),
    (0, express_validator_1.body)('maritalStatus')
        .optional()
        .isIn(['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'])
        .withMessage('Invalid marital status'),
    (0, express_validator_1.body)('emergencyContacts')
        .optional()
        .isArray().withMessage('Emergency contacts must be an array')
        .custom((value) => {
        if (Array.isArray(value)) {
            for (const contact of value) {
                if (!contact.name || !contact.phone || !contact.relationship) {
                    throw new Error('Each emergency contact must have name, phone, and relationship');
                }
            }
        }
        return true;
    })
];
exports.createEmployeeRules = createEmployeeRules;
/**
 * Validation rules for updating an employee
 */
const updateEmployeeRules = () => [
    (0, express_validator_1.body)('firstName')
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 }).withMessage('First name must be 2-50 characters'),
    (0, express_validator_1.body)('lastName')
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 }).withMessage('Last name must be 2-50 characters'),
    (0, express_validator_1.body)('email')
        .optional()
        .trim()
        .isEmail().withMessage('Invalid email format')
        .normalizeEmail(),
    (0, express_validator_1.body)('phone')
        .optional()
        .trim()
        .matches(/^[\d\s\-\+\(\)]*$/).withMessage('Invalid phone number format'),
    (0, express_validator_1.body)('position')
        .optional()
        .trim()
        .isLength({ max: 100 }).withMessage('Position must be 100 characters or less'),
    (0, express_validator_1.body)('department')
        .optional()
        .isMongoId().withMessage('Invalid department ID'),
    (0, express_validator_1.body)('manager')
        .optional()
        .isMongoId().withMessage('Invalid manager ID'),
    (0, express_validator_1.body)('employmentType')
        .optional()
        .isIn(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'TEMPORARY'])
        .withMessage('Invalid employment type'),
    (0, express_validator_1.body)('gender')
        .optional()
        .isIn(['MALE', 'FEMALE', 'OTHER'])
        .withMessage('Invalid gender value'),
    (0, express_validator_1.body)('maritalStatus')
        .optional()
        .isIn(['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'])
        .withMessage('Invalid marital status')
];
exports.updateEmployeeRules = updateEmployeeRules;
/**
 * Validation rules for list employees query
 */
const listEmployeesRules = () => [
    (0, express_validator_1.query)('q')
        .optional()
        .trim()
        .isLength({ min: 2, max: 100 }).withMessage('Search query must be 2-100 characters'),
    (0, express_validator_1.query)('department')
        .optional()
        .isMongoId().withMessage('Invalid department ID'),
    (0, express_validator_1.query)('employmentType')
        .optional()
        .isIn(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'TEMPORARY'])
        .withMessage('Invalid employment type'),
    (0, express_validator_1.query)('page')
        .optional()
        .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    (0, express_validator_1.query)('limit')
        .optional()
        .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
];
exports.listEmployeesRules = listEmployeesRules;
/**
 * Validation rules for getting a single employee
 */
const getEmployeeRules = () => [
    (0, express_validator_1.param)('id')
        .isMongoId().withMessage('Invalid employee ID')
];
exports.getEmployeeRules = getEmployeeRules;
/**
 * Validation rules for updating an employee by ID
 */
const updateEmployeeByIdRules = () => [
    (0, express_validator_1.param)('id')
        .isMongoId().withMessage('Invalid employee ID'),
    ...(0, exports.updateEmployeeRules)()
];
exports.updateEmployeeByIdRules = updateEmployeeByIdRules;
/**
 * Validation rules for deleting an employee
 */
const deleteEmployeeRules = () => [
    (0, express_validator_1.param)('id')
        .isMongoId().withMessage('Invalid employee ID')
];
exports.deleteEmployeeRules = deleteEmployeeRules;
