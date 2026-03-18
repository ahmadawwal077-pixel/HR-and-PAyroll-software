import { Request, Response } from 'express';
import Deduction from '../models/Deduction';
import { applyDeductions } from '../services/payrollDeductionEngine';

const ERROR_MESSAGE = 'Server error';

function getCompanyFromRequest(req: Request) {
  return (req as any).user?.company;
}

function normalizeDeductionInput(input: any) {
  const ranges = Array.isArray(input.ranges)
    ? input.ranges
        .map((r: any) => ({
          range_min: r.range_min !== undefined ? Number(r.range_min) : undefined,
          range_max: r.range_max !== undefined ? Number(r.range_max) : undefined,
          value: r.value !== undefined ? Number(r.value) : undefined
        }))
        .filter((r: any) => r.range_min !== undefined && r.range_max !== undefined && r.value !== undefined)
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

export const createDeduction = async (req: Request, res: Response) => {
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
    } else {
      data.ranges = undefined;
      data.range_min = undefined;
      data.range_max = undefined;
    }

    if (data.is_active && data.deduction_type === 'percentage_by_range' && data.ranges) {
      for (const range of data.ranges) {
        const overlapping = await Deduction.findOne({
          company,
          is_active: true,
          deduction_type: 'percentage_by_range',
          _id: { $ne: (req.params as any).id || undefined },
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

    const exists = await Deduction.findOne({ company, name: data.name });
    if (exists) {
      return res.status(400).json({ message: 'Deduction name already exists' });
    }

    const deduction = new Deduction({ ...data, company });
    await deduction.save();
    res.status(201).json(deduction);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: ERROR_MESSAGE });
  }
};

export const getDeductions = async (req: Request, res: Response) => {
  try {
    const company = getCompanyFromRequest(req);
    const deductions = await Deduction.find({ company }).sort({ priority: 1, range_min: 1 }).lean();
    res.json(deductions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: ERROR_MESSAGE });
  }
};

export const getDeductionById = async (req: Request, res: Response) => {
  try {
    const company = getCompanyFromRequest(req);
    const { id } = req.params;
    const deduction = await Deduction.findOne({ _id: id, company }).lean();
    if (!deduction) return res.status(404).json({ message: 'Deduction not found' });
    res.json(deduction);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: ERROR_MESSAGE });
  }
};

export const updateDeduction = async (req: Request, res: Response) => {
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
    } else {
      data.ranges = undefined;
      data.range_min = undefined;
      data.range_max = undefined;
    }

    if (data.is_active && data.deduction_type === 'percentage_by_range' && data.ranges) {
      for (const range of data.ranges) {
        const overlapping = await Deduction.findOne({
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

    const exists = await Deduction.findOne({ company, name: data.name, _id: { $ne: id } });
    if (exists) {
      return res.status(400).json({ message: 'Deduction name already exists' });
    }

    const deduction = await Deduction.findOneAndUpdate({ _id: id, company }, { $set: data }, { new: true });
    if (!deduction) return res.status(404).json({ message: 'Deduction not found' });
    res.json(deduction);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: ERROR_MESSAGE });
  }
};

export const deleteDeduction = async (req: Request, res: Response) => {
  try {
    const company = getCompanyFromRequest(req);
    const { id } = req.params;
    const deduction = await Deduction.findOneAndDelete({ _id: id, company });
    if (!deduction) return res.status(404).json({ message: 'Deduction not found' });
    res.json({ message: 'Deduction deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: ERROR_MESSAGE });
  }
};

export const getDeductionsForGross = async (req: Request, res: Response) => {
  try {
    const company = getCompanyFromRequest(req);
    const baseSalary = Number(req.query.baseSalary ?? req.query.grossSalary ?? 0);
    if (isNaN(baseSalary) || baseSalary < 0) {
      return res.status(400).json({ message: 'Invalid baseSalary parameter' });
    }

    const result = await applyDeductions(baseSalary, company);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: ERROR_MESSAGE });
  }
};
