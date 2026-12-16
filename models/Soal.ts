import mongoose, { Schema, model, models, Document } from "mongoose";

export interface IPilihan {
  label: string;
  teks: string;
}

export type TipeSoal = "pg" | "essay";

export interface ISoal extends Document {
  ujian: mongoose.Types.ObjectId;
  tipe: TipeSoal; // pg = pilihan ganda, essay = uraian
  pertanyaan: string;
  pilihan: IPilihan[];
  jawabanBenar: string;
  urutan: number;
  createdAt: Date;
  updatedAt: Date;
}

const PilihanSchema = new Schema<IPilihan>(
  {
    label: { type: String, required: true },
    teks: { type: String, required: true },
  },
  { _id: false }
);

const SoalSchema = new Schema<ISoal>(
  {
    ujian: { type: Schema.Types.ObjectId, ref: "Ujian", required: true },
    tipe: { type: String, enum: ["pg", "essay"], default: "pg" },
    pertanyaan: { type: String, required: true },
    pilihan: { type: [PilihanSchema], default: [] },
    jawabanBenar: { type: String, default: "" },
    urutan: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Soal = models.Soal || model<ISoal>("Soal", SoalSchema);

export default Soal;
