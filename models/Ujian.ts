import mongoose, { Schema, model, models, Document } from "mongoose";
import "@/models/Subject"; // daftarkan model Subject untuk populate("subject")

export interface IUjian extends Document {
  judul: string;
  kelas: mongoose.Types.ObjectId;
  guru: mongoose.Types.ObjectId;
  subject?: mongoose.Types.ObjectId; // mata pelajaran ujian/kuis (data lama bisa kosong)
  tanggalMulai?: Date;
  tanggalSelesai?: Date;
  durasiMenit?: number;
  tipeUjian: string;
  status: "Draft" | "Aktif" | "Selesai";
  fileSoal?: string;
  tampilNilai?: boolean; // true = nilai boleh dilihat siswa
  createdAt: Date;
  updatedAt: Date;
}

const UjianSchema = new Schema<IUjian>(
  {
    judul: { type: String, required: true, trim: true },
    kelas: { type: Schema.Types.ObjectId, ref: "Kelas", required: true },
    guru: { type: Schema.Types.ObjectId, ref: "User", required: true },
    subject: { type: Schema.Types.ObjectId, ref: "Subject" },
    tanggalMulai: { type: Date },
    tanggalSelesai: { type: Date },
    durasiMenit: { type: Number, default: 90 },
    tipeUjian: { type: String, default: "Ujian Online" },
    status: {
      type: String,
      enum: ["Draft", "Aktif", "Selesai"],
      default: "Draft",
    },
    fileSoal: { type: String, default: "" },
    tampilNilai: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Ujian = models.Ujian || model<IUjian>("Ujian", UjianSchema);

export default Ujian;
