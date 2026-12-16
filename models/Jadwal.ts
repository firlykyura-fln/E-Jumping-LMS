import mongoose, { Schema, model, models, Document } from "mongoose";

export interface IJadwal extends Document {
  kelas: mongoose.Types.ObjectId;
  subject: mongoose.Types.ObjectId;
  guru: mongoose.Types.ObjectId;
  hari: number; // 1 = Senin ... 5 = Jumat
  jamMulai: string; // "HH:MM"
  jamSelesai: string; // "HH:MM"
  ruang?: string;
  createdAt: Date;
  updatedAt: Date;
}

const JadwalSchema = new Schema<IJadwal>(
  {
    kelas: { type: Schema.Types.ObjectId, ref: "Kelas", required: true },
    subject: { type: Schema.Types.ObjectId, ref: "Subject", required: true },
    guru: { type: Schema.Types.ObjectId, ref: "User", required: true },
    hari: { type: Number, required: true, min: 1, max: 5 },
    jamMulai: { type: String, required: true },
    jamSelesai: { type: String, required: true },
    ruang: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

JadwalSchema.index({ kelas: 1, hari: 1 });
JadwalSchema.index({ guru: 1, hari: 1 });

const Jadwal = models.Jadwal || model<IJadwal>("Jadwal", JadwalSchema);
export default Jadwal;
