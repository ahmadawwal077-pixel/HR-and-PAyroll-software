import mongoose, { Schema, Document } from 'mongoose';

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'halfday' | 'wfh';

export interface IAttendance extends Document {
  employee: mongoose.Types.ObjectId;
  company: mongoose.Types.ObjectId;
  date: Date;
  status: AttendanceStatus;
  checkInTime?: Date;
  checkOutTime?: Date;
  workLocation?: string;
  notes?: string;
  isRemote?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const AttendanceSchema: Schema = new Schema(
  {
    employee: {
      type: Schema.Types.ObjectId,
      ref: 'Employee',
      required: true
    },
    company: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: ['present', 'absent', 'late', 'halfday', 'wfh'],
      default: 'absent'
    },
    checkInTime: Date,
    checkOutTime: Date,
    workLocation: String,
    notes: String,
    isRemote: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

// Indexes for performance
AttendanceSchema.index({ employee: 1, date: 1 });
AttendanceSchema.index({ company: 1, date: 1 });
AttendanceSchema.index({ date: 1 });

export default mongoose.model<IAttendance>('Attendance', AttendanceSchema);
