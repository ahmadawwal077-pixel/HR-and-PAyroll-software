import Deduction, { IDeduction } from '../models/Deduction';
import mongoose from 'mongoose';

interface AppliedDeduction {
  id: string;
  name: string;
  deduction_type: 'fixed_percent' | 'fixed_amount' | 'percentage_by_range';
  value: number;
  amount: number;
}

interface ApplyDeductionsResult {
  deductions: AppliedDeduction[];
  totalDeduction: number;
}

export async function applyDeductions(baseSalary: number, companyId: mongoose.Types.ObjectId | string): Promise<ApplyDeductionsResult> {
  const deductions = await Deduction.find({ company: companyId, is_active: true }).sort({ priority: 1, _id: 1 }).lean();

  const applied: AppliedDeduction[] = [];
  let totalDeduction = 0;

  for (const deduction of deductions as IDeduction[]) {
    const type = deduction.deduction_type;

    if (type === 'fixed_percent') {
      const amount = Number(((baseSalary * deduction.value) / 100).toFixed(2));
      if (amount > 0) {
        applied.push({
          id: deduction._id.toString(),
          name: deduction.name,
          deduction_type: deduction.deduction_type,
          value: deduction.value,
          amount
        });
        totalDeduction += amount;
      }
      continue;
    }

    if (type === 'fixed_amount') {
      const amount = deduction.value;
      if (amount > 0) {
        applied.push({
          id: deduction._id.toString(),
          name: deduction.name,
          deduction_type: deduction.deduction_type,
          value: deduction.value,
          amount
        });
        totalDeduction += amount;
      }
      continue;
    }

    if (type === 'percentage_by_range') {
      const applicableRanges = deduction.ranges?.filter(range => baseSalary >= range.range_min && baseSalary <= range.range_max) || [];

      if (applicableRanges.length === 0 && deduction.range_min !== undefined && deduction.range_max !== undefined) {
        if (baseSalary >= deduction.range_min && baseSalary <= deduction.range_max) {
          const amount = Number(((baseSalary * deduction.value) / 100).toFixed(2));
          applied.push({
            id: deduction._id.toString(),
            name: deduction.name,
            deduction_type: deduction.deduction_type,
            value: deduction.value,
            amount
          });
          totalDeduction += amount;
        }
        continue;
      }

      for (const range of applicableRanges) {
        const amount = Number(((baseSalary * range.value) / 100).toFixed(2));
        if (amount > 0) {
          applied.push({
            id: deduction._id.toString(),
            name: deduction.name,
            deduction_type: deduction.deduction_type,
            value: range.value,
            amount
          });
          totalDeduction += amount;
        }
      }
      continue;
    }

    // unrecognized type, skip
  }

  totalDeduction = Number(totalDeduction.toFixed(2));

  return { deductions: applied, totalDeduction };
}

export type { AppliedDeduction, ApplyDeductionsResult };
