import mongoose, { Schema, Document as MDoc } from 'mongoose';

export interface IDocument extends MDoc {
  filename: string;
  path: string;
  mimetype: string;
  size: number;
  employee: mongoose.Types.ObjectId;
  company: mongoose.Types.ObjectId;
  uploadedBy?: mongoose.Types.ObjectId;
}

const DocumentSchema: Schema = new Schema(
  {
    filename: { type: String, required: true },
    path: { type: String, required: true },
    mimetype: String,
    size: Number,
    employee: { type: Schema.Types.ObjectId, ref: 'Employee' },
    company: { type: Schema.Types.ObjectId, ref: 'Company' },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

export default mongoose.model<IDocument>('Document', DocumentSchema);
