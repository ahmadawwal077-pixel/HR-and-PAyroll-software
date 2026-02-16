import mongoose, { Schema, Document } from 'mongoose';

export interface CompanySettings {
  // HR & Payroll Settings
  salaryPaymentDay?: number; // Day of month for salary payment (1-31)
  currency?: string; // Default: 'USD'
  workWeekDays?: string[]; // e.g., ['Monday', 'Tuesday', ..., 'Friday']
  workHoursPerDay?: number; // Standard: 8
  
  // Security Settings
  passwordExpiryDays?: number; // Force password change after N days
  sessionTimeoutMinutes?: number; // Auto logout after inactive period
  twoFactorAuthRequired?: boolean; // MFA requirement
  
  // Leave Management
  defaultAnnualLeaveBalance?: number; // Default leave balance for new employees
  leaveApprovalRequired?: boolean; // Require manager approval
  carryOverAllowedDays?: number; // Days that can be carried to next year
  
  // Attendance Settings
  attendanceTrackingEnabled?: boolean;
  lateArrivalThresholdMinutes?: number;
  
  // Email Settings
  companyEmail?: string;
  emailSMTPEnabled?: boolean;
  
  // Custom Fields
  customFields?: Record<string, string>;
  
  // Logging & Compliance
  auditLoggingEnabled?: boolean;
  dataRetentionMonths?: number;
}

export interface ICompany extends Document {
  name: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  registrationNumber?: string;
  taxId?: string;
  
  // Multi-tenancy
  settings: CompanySettings;
  isActive: boolean;
  
  // Timestamps
  createdAt?: Date;
  updatedAt?: Date;
}

const CompanySchema: Schema = new Schema(
  {
    name: { 
      type: String, 
      required: [true, 'Company name is required'],
      trim: true,
      index: true
    },
    email: { 
      type: String, 
      lowercase: true,
      sparse: true
    },
    phone: String,
    website: String,
    address: String,
    city: String,
    state: String,
    country: String,
    zipCode: String,
    registrationNumber: { 
      type: String, 
      unique: true,
      sparse: true
    },
    taxId: String,
    documents: {
      certificateOfIncorporation: { type: String },
      validID: { type: String },
      logo: { type: String }
    },
    plan: { type: String, enum: ['Free', 'Premium'], default: 'Free' },
    
    // Multi-tenancy settings
    settings: {
      salaryPaymentDay: { type: Number, default: 1, min: 1, max: 31 },
      currency: { type: String, default: 'USD' },
      workWeekDays: { type: [String], default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] },
      workHoursPerDay: { type: Number, default: 8, min: 1, max: 12 },
      
      passwordExpiryDays: { type: Number, default: 90 },
      sessionTimeoutMinutes: { type: Number, default: 60 },
      twoFactorAuthRequired: { type: Boolean, default: false },
      
      defaultAnnualLeaveBalance: { type: Number, default: 20 },
      leaveApprovalRequired: { type: Boolean, default: true },
      carryOverAllowedDays: { type: Number, default: 5 },
      
      attendanceTrackingEnabled: { type: Boolean, default: true },
      lateArrivalThresholdMinutes: { type: Number, default: 15 },
      
      companyEmail: String,
      emailSMTPEnabled: { type: Boolean, default: false },
      
      customFields: { type: Schema.Types.Mixed, default: {} },
      
      auditLoggingEnabled: { type: Boolean, default: true },
      dataRetentionMonths: { type: Number, default: 84 } // 7 years default
    },
    
    isActive: { 
      type: Boolean, 
      default: true,
      index: true
    }
  },
  { 
    timestamps: true,
    indexes: [
      { name: 1, company: 1 } // Unique company names not enforced globally (multi-tenant)
    ]
  }
);

// Compound index for multi-tenancy
CompanySchema.index({ name: 1, isActive: 1 });

export default mongoose.model<ICompany>('Company', CompanySchema);
