import { Request, Response } from 'express';
import Department from '../models/Department';
import { logger } from '../utils/logger';

export const createDepartment = async (req: Request, res: Response) => {
  try {
    const { name, manager } = req.body;
    // @ts-ignore
    const company = req.user.company;
    // @ts-ignore
    const userId = req.user._id;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Department name is required' });
    }

    const existing = await Department.findOne({ name: name.trim(), company });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Department with this name already exists' });
    }

    const dept = new Department({ name: name.trim(), manager, company });
    await dept.save();

    logger.info(`Department created: ${dept._id} by user ${userId}`);
    res.status(201).json({ success: true, data: dept, message: 'Department created successfully' });
  } catch (err: any) {
    const errorMsg = err.message || 'Failed to create department';
    logger.error(`Error creating department: ${errorMsg}`);
    res.status(500).json({ success: false, message: errorMsg });
  }
};

export const listDepartments = async (req: Request, res: Response) => {
  try {
    // @ts-ignore
    const company = req.user.company;
    const items = await Department.find({ company }).populate('manager', 'firstName lastName email').sort({ createdAt: -1 });
    res.json({ success: true, data: items, total: items.length });
  } catch (err: any) {
    const errorMsg = err.message || 'Failed to list departments';
    logger.error(`Error listing departments: ${errorMsg}`);
    res.status(500).json({ success: false, message: errorMsg });
  }
};

export const getDepartment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const company = req.user.company;
    const dept = await Department.findOne({ _id: id, company }).populate('manager', 'firstName lastName email');
    if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });
    res.json({ success: true, data: dept });
  } catch (err: any) {
    const errorMsg = err.message || 'Failed to get department';
    logger.error(`Error getting department: ${errorMsg}`);
    res.status(500).json({ success: false, message: errorMsg });
  }
};

export const updateDepartment = async (req: Request, res: Response) => {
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
      const existing = await Department.findOne({ name: updates.name, company, _id: { $ne: id } });
      if (existing) {
        return res.status(409).json({ success: false, message: 'Department with this name already exists' });
      }
    }

    const dept = await Department.findOneAndUpdate({ _id: id, company }, updates, { new: true }).populate('manager', 'firstName lastName email');
    if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });

    logger.info(`Department updated: ${id} by user ${userId}`);
    res.json({ success: true, data: dept, message: 'Department updated successfully' });
  } catch (err: any) {
    const errorMsg = err.message || 'Failed to update department';
    logger.error(`Error updating department: ${errorMsg}`);
    res.status(500).json({ success: false, message: errorMsg });
  }
};

export const deleteDepartment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // @ts-ignore
    const company = req.user.company;
    // @ts-ignore
    const userId = req.user._id;

    const dept = await Department.findOneAndDelete({ _id: id, company });
    if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });

    logger.info(`Department deleted: ${id} by user ${userId}`);
    res.json({ success: true, data: dept, message: 'Department deleted successfully' });
  } catch (err: any) {
    const errorMsg = err.message || 'Failed to delete department';
    logger.error(`Error deleting department: ${errorMsg}`);
    res.status(500).json({ success: false, message: errorMsg });
  }
};
