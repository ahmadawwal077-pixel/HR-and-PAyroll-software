import { Request, Response } from 'express';
import Salary from '../models/Salary';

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
    
    const totalPayroll = salaries.reduce((sum, s) => sum + (s.baseSalary + (s.allowances || 0)), 0);
    const avgSalary = totalPayroll / salaries.length;
    
    res.json({ 
      total: salaries.length, 
      totalPayroll, 
      avgSalary, 
      salaries 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
