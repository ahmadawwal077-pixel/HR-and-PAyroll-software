import mongoose, { Schema, Document } from 'mongoose';

export type OfferStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired';
export type EmploymentType = 'full-time' | 'part-time' | 'contract' | 'internship';

export interface IOffer extends Document {
  applicant: mongoose.Types.ObjectId;
  job: mongoose.Types.ObjectId;
  salary: number;
  benefits: string[];
  startDate: Date;
  employmentType: EmploymentType;
  offerLetter?: {
    filename: string;
    url: string;
  };
  status: OfferStatus;
  sentDate?: Date;
  responseDate?: Date;
  signedDocument?: {
    filename: string;
    url: string;
  };
  expiryDate?: Date;
  createdBy: mongoose.Types.ObjectId;
  company: mongoose.Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const OfferSchema: Schema = new Schema(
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
    salary: {
      type: Number,
      required: true
    },
    benefits: [String],
    startDate: {
      type: Date,
      required: true
    },
    employmentType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship'],
      required: true
    },
    offerLetter: {
      filename: String,
      url: String
    },
    status: {
      type: String,
      enum: ['draft', 'sent', 'accepted', 'rejected', 'expired'],
      default: 'draft'
    },
    sentDate: Date,
    responseDate: Date,
    expiryDate: Date,
    signedDocument: {
      filename: String,
      url: String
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
    }
  },
  { timestamps: true }
);

// Index for better query performance
OfferSchema.index({ company: 1, status: 1 });
OfferSchema.index({ applicant: 1 });

export default mongoose.model<IOffer>('Offer', OfferSchema);
