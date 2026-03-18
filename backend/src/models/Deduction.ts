import mongoose, { Schema, Document } from 'mongoose';

export interface IRangesItem {
  range_min: number;
  range_max: number;
  value: number;
}

export interface IDeduction extends Document {
  name: string;
  description?: string;
  range_min?: number;
  range_max?: number;
  ranges?: IRangesItem[];
  deduction_type: 'fixed_percent' | 'fixed_amount' | 'percentage_by_range';
  value: number;
  priority: number;
  is_active: boolean;
  company: mongoose.Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const DeductionSchema: Schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    range_min: { type: Number, min: 0 },
    range_max: { type: Number, min: 0 },
    ranges: [
      {
        range_min: { type: Number, min: 0, required: true },
        range_max: { type: Number, min: 0, required: true },
        value: { type: Number, min: 0, required: true }
      }
    ],
    deduction_type: {
      type: String,
      required: true,
      enum: ['fixed_percent', 'fixed_amount', 'percentage_by_range'],
      lowercase: true
    },
    value: { type: Number, required: true, min: 0 },
    priority: { type: Number, required: true, default: 0 },
    is_active: { type: Boolean, required: true, default: true },
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true }
  },
  {
    timestamps: true
  }
);

DeductionSchema.index({ company: 1, is_active: 1, range_min: 1, range_max: 1 });
DeductionSchema.index({ company: 1, name: 1 }, { unique: true, partialFilterExpression: { name: { $exists: true } } });

export default mongoose.model<IDeduction>('Deduction', DeductionSchema);
