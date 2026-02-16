import mongoose, { Schema, Document } from 'mongoose';

export type InterviewType = 'phone' | 'video' | 'technical' | 'hr' | 'final';
export type InterviewStatus = 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
export type InterviewRecommendation = 'hire' | 'reject' | 'next-round';

export interface IInterviewFeedback {
  interviewer: mongoose.Types.ObjectId;
  rating: number;
  strengths: string;
  weaknesses: string;
  notes: string;
  recommendation: InterviewRecommendation;
  submittedAt: Date;
}

export interface IInterview extends Document {
  applicant: mongoose.Types.ObjectId;
  job: mongoose.Types.ObjectId;
  type: InterviewType;
  scheduledBy: mongoose.Types.ObjectId;
  interviewers: mongoose.Types.ObjectId[];
  dateTime: Date;
  duration: number; // in minutes
  location: string;
  meetingLink?: string;
  status: InterviewStatus;
  feedback: IInterviewFeedback[];
  company: mongoose.Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const FeedbackSchema: Schema = new Schema(
  {
    interviewer: {
      type: Schema.Types.ObjectId,
      ref: 'Employee',
      required: true
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    strengths: String,
    weaknesses: String,
    notes: String,
    recommendation: {
      type: String,
      enum: ['hire', 'reject', 'next-round'],
      required: true
    },
    submittedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const InterviewSchema: Schema = new Schema(
  {
    applicant: {
      type: Schema.Types.ObjectId,
      ref: 'Applicant',
      required: true
    },
    job: {
      type: Schema.Types.ObjectId,
      ref: 'Job',
      required: true
    },
    type: {
      type: String,
      enum: ['phone', 'video', 'technical', 'hr', 'final'],
      required: true
    },
    scheduledBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    interviewers: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Employee'
      }
    ],
    dateTime: {
      type: Date,
      required: true
    },
    duration: {
      type: Number,
      default: 60 // minutes
    },
    location: {
      type: String,
      required: true
    },
    meetingLink: String,
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled', 'rescheduled'],
      default: 'scheduled'
    },
    feedback: [FeedbackSchema],
    company: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true
    }
  },
  { timestamps: true }
);

// Index for better query performance
InterviewSchema.index({ company: 1, dateTime: 1 });
InterviewSchema.index({ applicant: 1 });
InterviewSchema.index({ status: 1 });

export default mongoose.model<IInterview>('Interview', InterviewSchema);
