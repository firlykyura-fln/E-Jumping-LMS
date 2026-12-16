import mongoose, { Schema, model, models, Document } from "mongoose";

export type UserRole = "admin" | "guru" | "siswa" | "petugas";

export interface IUser extends Document {
  username: string;
  email?: string;
  password: string;
  name: string;
  role: UserRole;
  // Khusus guru
  mataPelajaran?: string; // teks gabungan nama mapel (dipakai tampilan lama)
  mapel?: mongoose.Types.ObjectId[]; // mata pelajaran yang diampu (maks 2)
  maxKelas?: number; // batas jumlah kelas yang boleh diajar
  // Khusus petugas
  jabatan?: string;
  // Khusus siswa
  kelas?: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    password: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ["admin", "guru", "siswa", "petugas"],
      required: true,
    },
    mataPelajaran: { type: String },
    mapel: [{ type: Schema.Types.ObjectId, ref: "Subject" }],
    maxKelas: { type: Number, min: 1 },
    jabatan: { type: String },
    kelas: { type: Schema.Types.ObjectId, ref: "Kelas", default: null },
  },
  {
    timestamps: true,
    // Hash password tidak pernah ikut dikirim ke browser lewat respons API
    toJSON: {
      transform: (_doc, ret) => {
        delete (ret as Record<string, unknown>).password;
        return ret;
      },
    },
  }
);

const User = models.User || model<IUser>("User", UserSchema);

export default User;
