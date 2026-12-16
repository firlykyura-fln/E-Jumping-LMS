import mongoose, { Schema, model, models, Document } from "mongoose";

export interface IJawabanSiswa {
  soal: mongoose.Types.ObjectId;
  jawaban: string; // PG: label pilihan (A/B/C/...), essay: teks jawaban. "" jika belum dijawab
  ragu: boolean;
  nilai?: number | null; // khusus essay: nilai 0-100 dari guru, null = belum dinilai
}

export interface IHasilUjian extends Document {
  ujian: mongoose.Types.ObjectId;
  siswa: mongoose.Types.ObjectId;
  jawaban: IJawabanSiswa[];
  status: "Berlangsung" | "Selesai";
  mulaiAt: Date;
  selesaiAt?: Date;
  skor: number;
  benar: number;
  salah: number;
  kosong: number;
  total: number;
  perluKoreksi: boolean; // true bila ada jawaban essay yang belum dinilai guru
  createdAt: Date;
  updatedAt: Date;
}

const JawabanSiswaSchema = new Schema<IJawabanSiswa>(
  {
    soal: { type: Schema.Types.ObjectId, ref: "Soal", required: true },
    jawaban: { type: String, default: "" },
    ragu: { type: Boolean, default: false },
    nilai: { type: Number, default: null },
  },
  { _id: false }
);

const HasilUjianSchema = new Schema<IHasilUjian>(
  {
    ujian: { type: Schema.Types.ObjectId, ref: "Ujian", required: true },
    siswa: { type: Schema.Types.ObjectId, ref: "User", required: true },
    jawaban: { type: [JawabanSiswaSchema], default: [] },
    status: {
      type: String,
      enum: ["Berlangsung", "Selesai"],
      default: "Berlangsung",
    },
    mulaiAt: { type: Date, default: Date.now },
    selesaiAt: { type: Date },
    skor: { type: Number, default: 0 },
    benar: { type: Number, default: 0 },
    salah: { type: Number, default: 0 },
    kosong: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    perluKoreksi: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Satu siswa hanya boleh mengerjakan satu ujian satu kali
HasilUjianSchema.index({ ujian: 1, siswa: 1 }, { unique: true });

const HasilUjian =
  models.HasilUjian || model<IHasilUjian>("HasilUjian", HasilUjianSchema);

export default HasilUjian;
