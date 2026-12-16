import mongoose, { Schema, model, models, Document } from "mongoose";

export interface IAssignment extends Document {
  judul: string;
  deskripsi?: string;
  subject?: mongoose.Types.ObjectId | null;
  kelas: mongoose.Types.ObjectId;
  guru: mongoose.Types.ObjectId;
  deadline?: Date;
  fileUrl?: string; // lampiran/soal dari guru (opsional)
  tampilNilai?: boolean; // true = nilai boleh dilihat siswa
  createdAt: Date;
  updatedAt: Date;
}

const AssignmentSchema = new Schema<IAssignment>(
  {
    judul: { type: String, required: true, trim: true },
    deskripsi: { type: String, default: "" },
    subject: { type: Schema.Types.ObjectId, ref: "Subject", default: null },
    kelas: { type: Schema.Types.ObjectId, ref: "Kelas", required: true },
    guru: { type: Schema.Types.ObjectId, ref: "User", required: true },
    deadline: { type: Date },
    fileUrl: { type: String, default: "" },
    tampilNilai: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Assignment =
  models.Assignment || model<IAssignment>("Assignment", AssignmentSchema);

export default Assignment;
