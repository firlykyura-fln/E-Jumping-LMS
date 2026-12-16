import mongoose, { Schema, model, models, Document } from "mongoose";

export interface ITimProyek {
  namaTim: string;
  anggota: string[];
  statusKirim: "Belum Kirim" | "Sudah Kirim";
  fileSubmission?: string;
  nilai?: number;
}

export interface ITahapanProyek {
  judul: string;
  deskripsi?: string;
  status: "Belum Mulai" | "Dalam Proses" | "Selesai";
}

export interface IProyek extends Document {
  judul: string;
  deskripsi?: string;
  bidangProyek?: string;
  kelas: mongoose.Types.ObjectId;
  guru: mongoose.Types.ObjectId;
  deadline?: Date;
  fileFormat?: string;
  fileLampiran?: string;
  status: "Berjalan" | "Menunggu Review" | "Selesai";
  tim: ITimProyek[];
  tahapan?: ITahapanProyek[];
  tampilNilai?: boolean; // true = nilai kelompok boleh dilihat siswa
  createdAt: Date;
  updatedAt: Date;
}

const TimProyekSchema = new Schema<ITimProyek>(
  {
    namaTim: { type: String, required: true },
    anggota: { type: [String], default: [] },
    statusKirim: {
      type: String,
      enum: ["Belum Kirim", "Sudah Kirim"],
      default: "Belum Kirim",
    },
    fileSubmission: { type: String, default: "" },
    nilai: { type: Number, default: null },
  },
  { _id: false }
);

const TahapanProyekSchema = new Schema<ITahapanProyek>(
  {
    judul: { type: String, required: true },
    deskripsi: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Belum Mulai", "Dalam Proses", "Selesai"],
      default: "Belum Mulai",
    },
  },
  { _id: false }
);

const ProyekSchema = new Schema<IProyek>(
  {
    judul: { type: String, required: true, trim: true },
    deskripsi: { type: String, default: "" },
    bidangProyek: { type: String, default: "" },
    kelas: { type: Schema.Types.ObjectId, ref: "Kelas", required: true },
    guru: { type: Schema.Types.ObjectId, ref: "User", required: true },
    deadline: { type: Date },
    fileFormat: { type: String, default: "" },
    fileLampiran: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Berjalan", "Menunggu Review", "Selesai"],
      default: "Berjalan",
    },
    tim: { type: [TimProyekSchema], default: [] },
    tahapan: { type: [TahapanProyekSchema], default: [] },
    tampilNilai: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Proyek = models.Proyek || model<IProyek>("Proyek", ProyekSchema);

export default Proyek;
