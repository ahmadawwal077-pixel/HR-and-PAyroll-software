import mongoose, { Schema, Document } from 'mongoose';

export type LeaveType = 'ANNUAL' | 'SICK' | 'CASUAL' | 'MATERNITY' | 'PATERNITY' | 'UNPAID' | 'OTHER';
export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface ILeaveRequest extends Document {
  employee: mongoose.Types.ObjectId;
  manager: mongoose.Types.ObjectId;
  company: mongoose.Types.ObjectId;
  leaveType: LeaveType;
  startDate: Date;
  endDate: Date;
  numberOfDays: number;
  reason: string;
  status: LeaveStatus;
  approvedByManager?: boolean;
  managerComment?: string;
  approvedAt?: Date;
  rejectedAt?: Date;
  cancellledAt?: Date;
  attachments?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

const LeaveRequestSchema: Schema = new Schema(
  {
    employee: {
      type: Schema.Types.ObjectId,
      ref: 'Employee',
      required: true
    },
    manager: {
      type: Schema.Types.ObjectId,
      ref: 'Employee'
    },
    company: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true
    },
    leaveType: {
      type: String,
      enum: ['ANNUAL', 'SICK', 'CASUAL', 'MATERNITY', 'PATERNITY', 'UNPAID', 'OTHER'],
      default: 'ANNUAL'
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    numberOfDays: {
      type: Number,
      required: true
    },
    reason: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending'
    },
    approvedByManager: {
      type: Boolean,
      default: false
    },
    managerComment: String,
    approvedAt: Date,
    rejectedAt: Date,
    cancellledAt: Date,
    attachments: [String]
  },
  { timestamps: true }
);

// Indexes for performance
LeaveRequestSchema.index({ employee: 1, company: 1 });
LeaveRequestSchema.index({ manager: 1, company: 1 });
LeaveRequestSchema.index({ status: 1 });
LeaveRequestSchema.index({ startDate: 1, endDate: 1 });

export default mongoose.model<ILeaveRequest>('LeaveRequest', LeaveRequestSchema);
