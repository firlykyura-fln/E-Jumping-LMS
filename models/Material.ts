import mongoose, { Schema, model, models, Document } from "mongoose";

export interface IMaterial extends Document {
  judul: string;
  konten?: string;
  fileUrl?: string;
  subject?: mongoose.Types.ObjectId | null;
  kelas?: mongoose.Types.ObjectId | null;
  guru: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const MaterialSchema = new Schema<IMaterial>(
  {
    judul: { type: String, required: true, trim: true },
    konten: { type: String, default: "" },
    fileUrl: { type: String, default: "" },
    subject: { type: Schema.Types.ObjectId, ref: "Subject", default: null },
    kelas: { type: Schema.Types.ObjectId, ref: "Kelas", default: null },
    guru: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

const Material = models.Material || model<IMaterial>("Material", MaterialSchema);

export default Material;
