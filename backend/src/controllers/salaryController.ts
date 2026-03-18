import { Request, Response } from 'express';
import Salary from '../models/Salary';
import { applyDeductions } from '../services/payrollDeductionEngine';

export const createSalary = async (req: Request, res: Response) => {
  try {
    const { employee, baseSalary, allowances, deductions } = req.body;
    // @ts-ignore
    const company = req.user.company;
    const salary = new Salary({ employee, baseSalary, allowances, deductions, company });
    await salary.save();
    res.status(201).json(salary);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const listSalaryByEmployee = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const company = req.user.company;
    const salaries = await Salary.find({ employee: id, company }).populate('employee');
    res.json(salaries);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getCurrentSalary = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const company = req.user.company;
    const salary = await Salary.findOne({ 
      employee: id, 
      company,
      endDate: { $exists: false }
    }).populate('employee');
    if (!salary) return res.status(404).json({ message: 'No active salary' });
    res.json(salary);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateSalary = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    // @ts-ignore
    const company = req.user.company;
    const salary = await Salary.findOneAndUpdate({ _id: id, company }, updates, { new: true });
    if (!salary) return res.status(404).json({ message: 'Not found' });
    res.json(salary);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteSalary = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const company = req.user.company;
    const salary = await Salary.findOneAndDelete({ _id: id, company });
    if (!salary) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getSalaryReport = async (req: Request, res: Response) => {
  try {
    // @ts-ignore
    const company = req.user.company;
    const salaries = await Salary.find({ company, endDate: { $exists: false } })
      .populate('employee')
      .sort({ baseSalary: -1 });

    const enrichedSalaries = await Promise.all(
      salaries.map(async s => {
        const base = Number(s.baseSalary.toFixed(2));
        const deductionResult = await applyDeductions(base, company);
        const gross = Number((base + (s.allowances || 0)).toFixed(2));
        const totalDeduction = Number((deductionResult.totalDeduction + (s.deductions || 0)).toFixed(2));
        const netSalary = Number((gross - totalDeduction).toFixed(2));

        return {
          ...s.toObject(),
          grossSalary: gross,
          deductionsApplied: deductionResult.deductions,
          totalDeductions: totalDeduction,
          netSalary
        };
      })
    );

    const totalPayroll = enrichedSalaries.reduce((sum, s) => sum + (s.netSalary || 0), 0);
    const avgSalary = enrichedSalaries.length > 0 ? totalPayroll / enrichedSalaries.length : 0;

    res.json({
      total: enrichedSalaries.length,
      totalPayroll,
      avgSalary,
      salaries: enrichedSalaries
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
