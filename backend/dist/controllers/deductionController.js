"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDeductionsForGross = exports.deleteDeduction = exports.updateDeduction = exports.getDeductionById = exports.getDeductions = exports.createDeduction = void 0;
const Deduction_1 = __importDefault(require("../models/Deduction"));
const payrollDeductionEngine_1 = require("../services/payrollDeductionEngine");
const ERROR_MESSAGE = 'Server error';
function getCompanyFromRequest(req) {
    return req.user?.company;
}
function normalizeDeductionInput(input) {
    const ranges = Array.isArray(input.ranges)
        ? input.ranges
            .map((r) => ({
            range_min: r.range_min !== undefined ? Number(r.range_min) : undefined,
            range_max: r.range_max !== undefined ? Number(r.range_max) : undefined,
            value: r.value !== undefined ? Number(r.value) : undefined
        }))
            .filter((r) => r.range_min !== undefined && r.range_max !== undefined && r.value !== undefined)
        : undefined;
    return {
        name: String(input.name || '').trim(),
        description: input.description ? String(input.description).trim() : '',
        range_min: input.range_min !== undefined ? Number(input.range_min) : undefined,
        range_max: input.range_max !== undefined ? Number(input.range_max) : undefined,
        ranges,
        deduction_type: String(input.deduction_type).toLowerCase(),
        value: Number(input.value),
        priority: Number(input.priority ?? 0),
        is_active: !!input.is_active
    };
}
const createDeduction = async (req, res) => {
    try {
        const company = getCompanyFromRequest(req);
        const data = normalizeDeductionInput(req.body);
        if (!['fixed_percent', 'fixed_amount', 'percentage_by_range'].includes(data.deduction_type)) {
            return res.status(400).json({ message: 'Invalid deduction type' });
        }
        if (data.deduction_type === 'percentage_by_range') {
            const ranges = data.ranges || (data.range_min !== undefined && data.range_max !== undefined ? [{ range_min: data.range_min, range_max: data.range_max, value: data.value }] : []);
            if (!ranges.length) {
                return res.status(400).json({ message: 'At least one range is required for percentage_by_range' });
            }
            for (const range of ranges) {
                if (range.range_min === undefined || range.range_max === undefined || range.range_min < 0 || range.range_max < 0 || range.range_min > range.range_max) {
                    return res.status(400).json({ message: 'Invalid salary ranges for percentage_by_range' });
                }
                if (range.value === undefined || range.value < 0 || range.value > 100) {
                    return res.status(400).json({ message: 'Percentage value must be between 0 and 100 for percentage_by_range' });
                }
            }
            data.range_min = undefined;
            data.range_max = undefined;
            data.ranges = ranges;
        }
        else {
            data.ranges = undefined;
            data.range_min = undefined;
            data.range_max = undefined;
        }
        if (data.is_active && data.deduction_type === 'percentage_by_range' && data.ranges) {
            for (const range of data.ranges) {
                const overlapping = await Deduction_1.default.findOne({
                    company,
                    is_active: true,
                    deduction_type: 'percentage_by_range',
                    _id: { $ne: req.params.id || undefined },
                    $or: [
                        { range_min: { $lte: range.range_max }, range_max: { $gte: range.range_min } },
                        { 'ranges.range_min': { $lte: range.range_max }, 'ranges.range_max': { $gte: range.range_min } }
                    ]
                });
                if (overlapping) {
                    return res.status(400).json({ message: 'Overlap with active deduction range' });
                }
            }
        }
        const exists = await Deduction_1.default.findOne({ company, name: data.name });
        if (exists) {
            return res.status(400).json({ message: 'Deduction name already exists' });
        }
        const deduction = new Deduction_1.default({ ...data, company });
        await deduction.save();
        res.status(201).json(deduction);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: ERROR_MESSAGE });
    }
};
exports.createDeduction = createDeduction;
const getDeductions = async (req, res) => {
    try {
        const company = getCompanyFromRequest(req);
        const deductions = await Deduction_1.default.find({ company }).sort({ priority: 1, range_min: 1 }).lean();
        res.json(deductions);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: ERROR_MESSAGE });
    }
};
exports.getDeductions = getDeductions;
const getDeductionById = async (req, res) => {
    try {
        const company = getCompanyFromRequest(req);
        const { id } = req.params;
        const deduction = await Deduction_1.default.findOne({ _id: id, company }).lean();
        if (!deduction)
            return res.status(404).json({ message: 'Deduction not found' });
        res.json(deduction);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: ERROR_MESSAGE });
    }
};
exports.getDeductionById = getDeductionById;
const updateDeduction = async (req, res) => {
    try {
        const company = getCompanyFromRequest(req);
        const { id } = req.params;
        const data = normalizeDeductionInput(req.body);
        if (!['fixed_percent', 'fixed_amount', 'percentage_by_range'].includes(data.deduction_type)) {
            return res.status(400).json({ message: 'Invalid deduction type' });
        }
        if (data.deduction_type === 'percentage_by_range') {
            const ranges = data.ranges || (data.range_min !== undefined && data.range_max !== undefined ? [{ range_min: data.range_min, range_max: data.range_max, value: data.value }] : []);
            if (!ranges.length) {
                return res.status(400).json({ message: 'At least one range is required for percentage_by_range' });
            }
            for (const range of ranges) {
                if (range.range_min === undefined || range.range_max === undefined || range.range_min < 0 || range.range_max < 0 || range.range_min > range.range_max) {
                    return res.status(400).json({ message: 'Invalid salary ranges for percentage_by_range' });
                }
                if (range.value === undefined || range.value < 0 || range.value > 100) {
                    return res.status(400).json({ message: 'Percentage value must be between 0 and 100 for percentage_by_range' });
                }
            }
            data.range_min = undefined;
            data.range_max = undefined;
            data.ranges = ranges;
        }
        else {
            data.ranges = undefined;
            data.range_min = undefined;
            data.range_max = undefined;
        }
        if (data.is_active && data.deduction_type === 'percentage_by_range' && data.ranges) {
            for (const range of data.ranges) {
                const overlapping = await Deduction_1.default.findOne({
                    company,
                    _id: { $ne: id },
                    is_active: true,
                    deduction_type: 'percentage_by_range',
                    $or: [
                        { range_min: { $lte: range.range_max }, range_max: { $gte: range.range_min } },
                        { 'ranges.range_min': { $lte: range.range_max }, 'ranges.range_max': { $gte: range.range_min } }
                    ]
                });
                if (overlapping) {
                    return res.status(400).json({ message: 'Overlap with active deduction range' });
                }
            }
        }
        const exists = await Deduction_1.default.findOne({ company, name: data.name, _id: { $ne: id } });
        if (exists) {
            return res.status(400).json({ message: 'Deduction name already exists' });
        }
        const deduction = await Deduction_1.default.findOneAndUpdate({ _id: id, company }, { $set: data }, { new: true });
        if (!deduction)
            return res.status(404).json({ message: 'Deduction not found' });
        res.json(deduction);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: ERROR_MESSAGE });
    }
};
exports.updateDeduction = updateDeduction;
const deleteDeduction = async (req, res) => {
    try {
        const company = getCompanyFromRequest(req);
        const { id } = req.params;
        const deduction = await Deduction_1.default.findOneAndDelete({ _id: id, company });
        if (!deduction)
            return res.status(404).json({ message: 'Deduction not found' });
        res.json({ message: 'Deduction deleted' });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: ERROR_MESSAGE });
    }
};
exports.deleteDeduction = deleteDeduction;
const getDeductionsForGross = async (req, res) => {
    try {
        const company = getCompanyFromRequest(req);
        const baseSalary = Number(req.query.baseSalary ?? req.query.grossSalary ?? 0);
        if (isNaN(baseSalary) || baseSalary < 0) {
            return res.status(400).json({ message: 'Invalid baseSalary parameter' });
        }
        const result = await (0, payrollDeductionEngine_1.applyDeductions)(baseSalary, company);
        res.json(result);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: ERROR_MESSAGE });
    }
};
exports.getDeductionsForGross = getDeductionsForGross;
