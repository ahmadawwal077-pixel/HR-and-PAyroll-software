import mongoose, { Schema, Document } from 'mongoose';

export type ApplicantSource = 'linkedin' | 'indeed' | 'company-site' | 'referral' | 'other';
export type ApplicantStatus = 'applied' | 'screened' | 'shortlisted' | 'interview' | 'offer' | 'hired' | 'rejected' | 'withdrawn';

export interface IEducation {
  institution: string;
  degree: string;
  field: string;
  startDate: Date;
  endDate?: Date;
  isCurrentlyStudying?: boolean;
}

export interface INote {
  content: string;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
}

export interface IApplicant extends Document {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  resume?: {
    filename: string;
    url: string;
    uploadedAt: Date;
  };
  coverLetter?: string;
  portfolio?: string;
  linkedin?: string;
  github?: string;
  experience: number; // years of experience
  currentCompany?: string;
  currentPosition?: string;
  education: IEducation[];
  skills: string[];
  source: ApplicantSource;
  referredBy?: string; // Employee ID if referred
  job: mongoose.Types.ObjectId;
  company: mongoose.Types.ObjectId;
  status: ApplicantStatus;
  tags: string[];
  notes: INote[];
  rating?: number; // 1-5 scale
  rejectionReason?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const EducationSchema: Schema = new Schema(
  {
    institution: String,
    degree: String,
    field: String,
    startDate: Date,
    endDate: Date,
    isCurrentlyStudying: Boolean
  },
  { _id: false }
);

const NoteSchema: Schema = new Schema(
  {
    content: String,
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const ApplicantSchema: Schema = new Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      trim: true
    },
    location: {
      type: String,
      trim: true
    },
    resume: {
      filename: String,
      url: String,
      uploadedAt: Date
    },
    coverLetter: String,
    portfolio: String,
    linkedin: String,
    github: String,
    experience: {
      type: Number,
      default: 0
    },
    currentCompany: String,
    currentPosition: String,
    education: [EducationSchema],
    skills: [String],
    source: {
      type: String,
      enum: ['linkedin', 'indeed', 'company-site', 'referral', 'other'],
      default: 'company-site'
    },
    referredBy: {
      type: Schema.Types.ObjectId,
      ref: 'Employee'
    },
    job: {
      type: Schema.Types.ObjectId,
      ref: 'Job',
      required: true
    },
    company: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true
    },
    status: {
      type: String,
      enum: ['applied', 'screened', 'shortlisted', 'interview', 'offer', 'hired', 'rejected', 'withdrawn'],
      default: 'applied'
    },
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    rejectionReason: String,
    tags: [String],
    notes: [NoteSchema]
  },
  { timestamps: true }
);

// Index for better query performance
ApplicantSchema.index({ company: 1, job: 1 });
ApplicantSchema.index({ email: 1, company: 1 });
ApplicantSchema.index({ status: 1 });

export default mongoose.model<IApplicant>('Applicant', ApplicantSchema);
