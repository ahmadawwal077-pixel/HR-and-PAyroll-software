import mongoose, { Schema, Document } from 'mongoose';

export type Role = 'SUPER_ADMIN' | 'COMPANY_ADMIN' | 'MANAGER' | 'EMPLOYEE';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: Role;
  company: mongoose.Types.ObjectId;
  isActive: boolean;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  lastLogin?: Date;
  passwordChangedAt?: Date;
}

const UserSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['SUPER_ADMIN','COMPANY_ADMIN','MANAGER','EMPLOYEE'], default: 'EMPLOYEE' },
    isActive: { type: Boolean, default: true },
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    resetPasswordToken: String,
    resetPasswordExpires: Date,
    lastLogin: Date,
    passwordChangedAt: Date
  },
  { timestamps: true }
);

export default mongoose.model<IUser>('User', UserSchema);
