"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSalaryReport = exports.deleteSalary = exports.updateSalary = exports.getCurrentSalary = exports.listSalaryByEmployee = exports.createSalary = void 0;
const Salary_1 = __importDefault(require("../models/Salary"));
const createSalary = async (req, res) => {
    try {
        const { employee, baseSalary, allowances, deductions } = req.body;
        // @ts-ignore
        const company = req.user.company;
        const salary = new Salary_1.default({ employee, baseSalary, allowances, deductions, company });
        await salary.save();
        res.status(201).json(salary);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.createSalary = createSalary;
const listSalaryByEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        // @ts-ignore
        const company = req.user.company;
        const salaries = await Salary_1.default.find({ employee: id, company }).populate('employee');
        res.json(salaries);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.listSalaryByEmployee = listSalaryByEmployee;
const getCurrentSalary = async (req, res) => {
    try {
        const { id } = req.params;
        // @ts-ignore
        const company = req.user.company;
        const salary = await Salary_1.default.findOne({
            employee: id,
            company,
            endDate: { $exists: false }
        }).populate('employee');
        if (!salary)
            return res.status(404).json({ message: 'No active salary' });
        res.json(salary);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getCurrentSalary = getCurrentSalary;
const updateSalary = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        // @ts-ignore
        const company = req.user.company;
        const salary = await Salary_1.default.findOneAndUpdate({ _id: id, company }, updates, { new: true });
        if (!salary)
            return res.status(404).json({ message: 'Not found' });
        res.json(salary);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.updateSalary = updateSalary;
const deleteSalary = async (req, res) => {
    try {
        const { id } = req.params;
        // @ts-ignore
        const company = req.user.company;
        const salary = await Salary_1.default.findOneAndDelete({ _id: id, company });
        if (!salary)
            return res.status(404).json({ message: 'Not found' });
        res.json({ message: 'Deleted' });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.deleteSalary = deleteSalary;
const getSalaryReport = async (req, res) => {
    try {
        // @ts-ignore
        const company = req.user.company;
        const salaries = await Salary_1.default.find({ company, endDate: { $exists: false } })
            .populate('employee')
            .sort({ baseSalary: -1 });
        const totalPayroll = salaries.reduce((sum, s) => sum + (s.baseSalary + (s.allowances || 0)), 0);
        const avgSalary = totalPayroll / salaries.length;
        res.json({
            total: salaries.length,
            totalPayroll,
            avgSalary,
            salaries
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getSalaryReport = getSalaryReport;
