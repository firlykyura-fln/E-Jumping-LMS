import { Schema, model, models, Document } from "mongoose";

export interface ISubject extends Document {
  nama: string;
  kode?: string;
  deskripsi?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SubjectSchema = new Schema<ISubject>(
  {
    nama: { type: String, required: true, trim: true },
    kode: { type: String, trim: true },
    deskripsi: { type: String, default: "" },
  },
  { timestamps: true }
);

SubjectSchema.index({ nama: 1 });

const Subject = models.Subject || model<ISubject>("Subject", SubjectSchema);

export default Subject;
