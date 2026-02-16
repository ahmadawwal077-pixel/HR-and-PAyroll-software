/**
 * Employee Validation Schemas
 * Express-validator schemas for employee endpoints
 */

import { body, query, param } from 'express-validator';

/**
 * Validation rules for creating an employee
 */
export const createEmployeeRules = () => [
  body('firstName')
    .trim()
    .notEmpty().withMessage('First name is required')
    .isLength({ min: 2, max: 50 }).withMessage('First name must be 2-50 characters'),
  
  body('lastName')
    .trim()
    .notEmpty().withMessage('Last name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Last name must be 2-50 characters'),
  
  body('email')
    .trim()
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),
  
  body('employeeId')
    .trim()
    .notEmpty().withMessage('Employee ID is required')
    .isLength({ min: 2, max: 20 }).withMessage('Employee ID must be 2-20 characters')
    .matches(/^[A-Z0-9\-]+$/).withMessage('Employee ID must contain only uppercase letters, numbers, and hyphens'),
  
  body('phone')
    .optional()
    .trim()
    .matches(/^[\d\s\-\+\(\)]*$/).withMessage('Invalid phone number format'),
  
  body('position')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Position must be 100 characters or less'),
  
  body('department')
    .optional()
    .isMongoId().withMessage('Invalid department ID'),
  
  body('manager')
    .optional()
    .isMongoId().withMessage('Invalid manager ID'),
  
  body('employmentType')
    .optional()
    .isIn(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'TEMPORARY'])
    .withMessage('Invalid employment type'),
  
  body('startDate')
    .optional()
    .isISO8601().withMessage('Invalid date format')
    .custom((value) => {
      if (new Date(value) > new Date()) {
        throw new Error('Start date cannot be in the future');
      }
      return true;
    }),
  
  body('dob')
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
  
  body('gender')
    .optional()
    .isIn(['MALE', 'FEMALE', 'OTHER'])
    .withMessage('Invalid gender value'),
  
  body('maritalStatus')
    .optional()
    .isIn(['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'])
    .withMessage('Invalid marital status'),
  
  body('emergencyContacts')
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

/**
 * Validation rules for updating an employee
 */
export const updateEmployeeRules = () => [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('First name must be 2-50 characters'),
  
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('Last name must be 2-50 characters'),
  
  body('email')
    .optional()
    .trim()
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),
  
  body('phone')
    .optional()
    .trim()
    .matches(/^[\d\s\-\+\(\)]*$/).withMessage('Invalid phone number format'),
  
  body('position')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Position must be 100 characters or less'),
  
  body('department')
    .optional()
    .isMongoId().withMessage('Invalid department ID'),
  
  body('manager')
    .optional()
    .isMongoId().withMessage('Invalid manager ID'),
  
  body('employmentType')
    .optional()
    .isIn(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'TEMPORARY'])
    .withMessage('Invalid employment type'),
  
  body('gender')
    .optional()
    .isIn(['MALE', 'FEMALE', 'OTHER'])
    .withMessage('Invalid gender value'),
  
  body('maritalStatus')
    .optional()
    .isIn(['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'])
    .withMessage('Invalid marital status')
];

/**
 * Validation rules for list employees query
 */
export const listEmployeesRules = () => [
  query('q')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('Search query must be 2-100 characters'),
  
  query('department')
    .optional()
    .isMongoId().withMessage('Invalid department ID'),
  
  query('employmentType')
    .optional()
    .isIn(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'TEMPORARY'])
    .withMessage('Invalid employment type'),
  
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
];

/**
 * Validation rules for getting a single employee
 */
export const getEmployeeRules = () => [
  param('id')
    .isMongoId().withMessage('Invalid employee ID')
];

/**
 * Validation rules for updating an employee by ID
 */
export const updateEmployeeByIdRules = () => [
  param('id')
    .isMongoId().withMessage('Invalid employee ID'),
  ...updateEmployeeRules()
];

/**
 * Validation rules for deleting an employee
 */
export const deleteEmployeeRules = () => [
  param('id')
    .isMongoId().withMessage('Invalid employee ID')
];
