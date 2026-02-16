import mongoose, { Schema, Document } from 'mongoose';

export interface ISalary extends Document {
  employee: mongoose.Types.ObjectId;
  company: mongoose.Types.ObjectId;
  baseSalary: number;
  allowances?: number;
  deductions?: number;
  currency?: string;
  effectiveDate?: Date;
  endDate?: Date;
}

const SalarySchema: Schema = new Schema(
  {
    employee: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    baseSalary: { type: Number, required: true },
    allowances: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' },
    effectiveDate: { type: Date, default: Date.now },
    endDate: Date
  },
  { timestamps: true }
);

export default mongoose.model<ISalary>('Salary', SalarySchema);
