"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteDepartment = exports.updateDepartment = exports.getDepartment = exports.listDepartments = exports.createDepartment = void 0;
const Department_1 = __importDefault(require("../models/Department"));
const logger_1 = require("../utils/logger");
const createDepartment = async (req, res) => {
    try {
        const { name, manager } = req.body;
        // @ts-ignore
        const company = req.user.company;
        // @ts-ignore
        const userId = req.user._id;
        if (!name || !name.trim()) {
            return res.status(400).json({ success: false, message: 'Department name is required' });
        }
        const existing = await Department_1.default.findOne({ name: name.trim(), company });
        if (existing) {
            return res.status(409).json({ success: false, message: 'Department with this name already exists' });
        }
        const dept = new Department_1.default({ name: name.trim(), manager, company });
        await dept.save();
        logger_1.logger.info(`Department created: ${dept._id} by user ${userId}`);
        res.status(201).json({ success: true, data: dept, message: 'Department created successfully' });
    }
    catch (err) {
        const errorMsg = err.message || 'Failed to create department';
        logger_1.logger.error(`Error creating department: ${errorMsg}`);
        res.status(500).json({ success: false, message: errorMsg });
    }
};
exports.createDepartment = createDepartment;
const listDepartments = async (req, res) => {
    try {
        // @ts-ignore
        const company = req.user.company;
        const items = await Department_1.default.find({ company }).populate('manager', 'firstName lastName email').sort({ createdAt: -1 });
        res.json({ success: true, data: items, total: items.length });
    }
    catch (err) {
        const errorMsg = err.message || 'Failed to list departments';
        logger_1.logger.error(`Error listing departments: ${errorMsg}`);
        res.status(500).json({ success: false, message: errorMsg });
    }
};
exports.listDepartments = listDepartments;
const getDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        // @ts-ignore
        const company = req.user.company;
        const dept = await Department_1.default.findOne({ _id: id, company }).populate('manager', 'firstName lastName email');
        if (!dept)
            return res.status(404).json({ success: false, message: 'Department not found' });
        res.json({ success: true, data: dept });
    }
    catch (err) {
        const errorMsg = err.message || 'Failed to get department';
        logger_1.logger.error(`Error getting department: ${errorMsg}`);
        res.status(500).json({ success: false, message: errorMsg });
    }
};
exports.getDepartment = getDepartment;
const updateDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        // @ts-ignore
        const company = req.user.company;
        // @ts-ignore
        const userId = req.user._id;
        if (updates.name !== undefined && (!updates.name || !updates.name.trim())) {
            return res.status(400).json({ success: false, message: 'Department name cannot be empty' });
        }
        if (updates.name) {
            updates.name = updates.name.trim();
            const existing = await Department_1.default.findOne({ name: updates.name, company, _id: { $ne: id } });
            if (existing) {
                return res.status(409).json({ success: false, message: 'Department with this name already exists' });
            }
        }
        const dept = await Department_1.default.findOneAndUpdate({ _id: id, company }, updates, { new: true }).populate('manager', 'firstName lastName email');
        if (!dept)
            return res.status(404).json({ success: false, message: 'Department not found' });
        logger_1.logger.info(`Department updated: ${id} by user ${userId}`);
        res.json({ success: true, data: dept, message: 'Department updated successfully' });
    }
    catch (err) {
        const errorMsg = err.message || 'Failed to update department';
        logger_1.logger.error(`Error updating department: ${errorMsg}`);
        res.status(500).json({ success: false, message: errorMsg });
    }
};
exports.updateDepartment = updateDepartment;
const deleteDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        // @ts-ignore
        const company = req.user.company;
        // @ts-ignore
        const userId = req.user._id;
        const dept = await Department_1.default.findOneAndDelete({ _id: id, company });
        if (!dept)
            return res.status(404).json({ success: false, message: 'Department not found' });
        logger_1.logger.info(`Department deleted: ${id} by user ${userId}`);
        res.json({ success: true, data: dept, message: 'Department deleted successfully' });
    }
    catch (err) {
        const errorMsg = err.message || 'Failed to delete department';
        logger_1.logger.error(`Error deleting department: ${errorMsg}`);
        res.status(500).json({ success: false, message: errorMsg });
    }
};
exports.deleteDepartment = deleteDepartment;
