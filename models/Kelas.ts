import mongoose, { Schema, model, models, Document } from "mongoose";

export interface IKelas extends Document {
  namaKelas: string;
  waliKelas?: mongoose.Types.ObjectId | null;
  guruPengajar?: mongoose.Types.ObjectId[];
  tahunAjaran?: string;
  kapasitas?: number; // maksimal jumlah siswa
  createdAt: Date;
  updatedAt: Date;
}

const KelasSchema = new Schema<IKelas>(
  {
    namaKelas: { type: String, required: true, trim: true },
    waliKelas: { type: Schema.Types.ObjectId, ref: "User", default: null },
    guruPengajar: [{ type: Schema.Types.ObjectId, ref: "User" }],
    tahunAjaran: { type: String, default: "" },
    kapasitas: { type: Number, default: 36, min: 1 },
  },
  { timestamps: true }
);

const Kelas = models.Kelas || model<IKelas>("Kelas", KelasSchema);

export default Kelas;
