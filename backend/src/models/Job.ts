import mongoose, { Schema, Document } from 'mongoose';

export type JobStatus = 'draft' | 'published' | 'closed' | 'on-hold';
export type EmploymentType = 'full-time' | 'part-time' | 'contract' | 'internship';
export type ExperienceLevel = 'entry' | 'mid' | 'senior' | 'lead' | 'manager';

export interface IJob extends Document {
  title: string;
  department: mongoose.Types.ObjectId;
  location: string;
  employmentType: EmploymentType;
  experience: {
    min: number;
    max: number;
    level: ExperienceLevel;
  };
  description: string;
  requirements: string[];
  responsibilities: string[];
  skills: string[];
  salary?: {
    min: number;
    max: number;
    currency: string;
    isVisible: boolean;
  };
  status: JobStatus;
  postedDate: Date;
  closingDate?: Date;
  openPositions: number;
  hiringManager: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  company: mongoose.Types.ObjectId;
  isTemplate?: boolean;
  templateName?: string;
  applicantsCount?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const JobSchema: Schema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [100, 'Job title cannot exceed 100 characters']
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: true
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true
    },
    employmentType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship'],
      default: 'full-time'
    },
    experience: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
      level: {
        type: String,
        enum: ['entry', 'mid', 'senior', 'lead', 'manager'],
        default: 'entry'
      }
    },
    description: {
      type: String,
      required: [true, 'Job description is required']
    },
    requirements: [String],
    responsibilities: [String],
    skills: [String],
    salary: {
      min: Number,
      max: Number,
      currency: { type: String, default: 'USD' },
      isVisible: { type: Boolean, default: false }
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'closed', 'on-hold'],
      default: 'draft'
    },
    postedDate: {
      type: Date,
      default: Date.now
    },
    closingDate: Date,
    openPositions: {
      type: Number,
      required: true,
      min: 1
    },
    hiringManager: {
      type: Schema.Types.ObjectId,
      ref: 'Employee',
      required: true
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    company: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true
    },
    isTemplate: {
      type: Boolean,
      default: false
    },
    templateName: String
  },
  { timestamps: true }
);

// Index for better query performance
JobSchema.index({ company: 1, status: 1 });
JobSchema.index({ department: 1 });
JobSchema.index({ hiringManager: 1 });

export default mongoose.model<IJob>('Job', JobSchema);
