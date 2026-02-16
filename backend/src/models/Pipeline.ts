import mongoose, { Schema, Document } from 'mongoose';

export type PipelineStage = 'applied' | 'screened' | 'shortlisted' | 'interview' | 'offer' | 'hired' | 'rejected';

export interface IPipelineApplicant {
  applicant: mongoose.Types.ObjectId;
  stage: PipelineStage;
  addedAt: Date;
  movedAt: Date;
  notes?: string;
  nextAction?: string;
}

export interface IPipeline extends Document {
  job: mongoose.Types.ObjectId;
  applicants: IPipelineApplicant[];
  totalApplicants: number;
  appliedCount: number;
  screenedCount: number;
  shortlistedCount: number;
  interviewCount: number;
  offerCount: number;
  hiredCount: number;
  rejectedCount: number;
  company: mongoose.Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const PipelineApplicantSchema: Schema = new Schema(
  {
    applicant: {
      type: Schema.Types.ObjectId,
      ref: 'Applicant',
      required: true
    },
    stage: {
      type: String,
      enum: ['applied', 'screened', 'shortlisted', 'interview', 'offer', 'hired', 'rejected'],
      required: true,
      default: 'applied'
    },
    addedAt: {
      type: Date,
      default: Date.now
    },
    movedAt: {
      type: Date,
      default: Date.now
    },
    notes: String,
    nextAction: String
  },
  { _id: false }
);

const PipelineSchema: Schema = new Schema(
  {
    job: {
      type: Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      unique: true
    },
    applicants: [PipelineApplicantSchema],
    totalApplicants: {
      type: Number,
      default: 0
    },
    appliedCount: {
      type: Number,
      default: 0
    },
    screenedCount: {
      type: Number,
      default: 0
    },
    shortlistedCount: {
      type: Number,
      default: 0
    },
    interviewCount: {
      type: Number,
      default: 0
    },
    offerCount: {
      type: Number,
      default: 0
    },
    hiredCount: {
      type: Number,
      default: 0
    },
    rejectedCount: {
      type: Number,
      default: 0
    },
    company: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true
    }
  },
  { timestamps: true }
);

// Index for better query performance
PipelineSchema.index({ company: 1, job: 1 });

export default mongoose.model<IPipeline>('Pipeline', PipelineSchema);
