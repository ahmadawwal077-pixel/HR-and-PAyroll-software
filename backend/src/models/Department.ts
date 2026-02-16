import mongoose, { Schema, Document } from 'mongoose';

export interface IDepartment extends Document {
  name: string;
  company: mongoose.Types.ObjectId;
  manager?: mongoose.Types.ObjectId;
}

const DepartmentSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    manager: { type: Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

export default mongoose.model<IDepartment>('Department', DepartmentSchema);
