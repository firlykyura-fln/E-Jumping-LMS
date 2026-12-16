import mongoose, { Schema, model, models, Document } from "mongoose";

export interface ILaporan extends Document {
  nama: string;
  tipe: "Summary Proyek" | "Data Siswa" | "Nilai Akhir";
  kelas?: mongoose.Types.ObjectId | null;
  kelasNama: string;
  semester: string;
  fileName: string;
  dibuatOleh: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const LaporanSchema = new Schema<ILaporan>(
  {
    nama: { type: String, required: true },
    tipe: {
      type: String,
      enum: ["Summary Proyek", "Data Siswa", "Nilai Akhir"],
      required: true,
    },
    kelas: { type: Schema.Types.ObjectId, ref: "Kelas", default: null },
    kelasNama: { type: String, default: "Semua Kelas" },
    semester: { type: String, default: "" },
    // Nama file di GridFS (wadah "laporan"), hanya bisa diunduh lewat API
    fileName: { type: String, required: true },
    dibuatOleh: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

const Laporan = models.Laporan || model<ILaporan>("Laporan", LaporanSchema);

export default Laporan;
