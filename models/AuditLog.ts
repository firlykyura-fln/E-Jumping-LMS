import mongoose, { Schema, model, models, Document } from "mongoose";

export type LevelLog = "info" | "warning" | "danger";
export type StatusLog = "berhasil" | "ditolak" | "gagal";
export type KategoriLog = "auth" | "akun" | "data" | "akses" | "laporan" | "sistem";

export interface IAuditLog extends Document {
  aktor?: mongoose.Types.ObjectId | null;
  aktorNama: string;
  aktorUsername: string;
  aktorRole: string;
  aktorJabatan?: string;
  aksi: string;
  kategori: KategoriLog;
  entitas?: string;
  level: LevelLog;
  status: StatusLog;
  target?: string;
  detail?: string;
  metode?: string;
  path?: string;
  ip?: string;
  userAgent?: string;
  createdAt: Date;
}

// Riwayat aktivitas bersifat "hanya tambah": tidak ada API untuk mengubah atau menghapusnya,
// sehingga bisa dipakai sebagai bukti bila ada perubahan yang mencurigakan.
const AuditLogSchema = new Schema<IAuditLog>(
  {
    aktor: { type: Schema.Types.ObjectId, ref: "User", default: null },
    aktorNama: { type: String, default: "Tidak dikenal" },
    aktorUsername: { type: String, default: "" },
    aktorRole: { type: String, default: "-" },
    aktorJabatan: { type: String, default: "" },
    aksi: { type: String, required: true },
    kategori: {
      type: String,
      enum: ["auth", "akun", "data", "akses", "laporan", "sistem"],
      default: "sistem",
    },
    entitas: { type: String, default: "" },
    level: { type: String, enum: ["info", "warning", "danger"], default: "info" },
    status: { type: String, enum: ["berhasil", "ditolak", "gagal"], default: "berhasil" },
    target: { type: String, default: "" },
    detail: { type: String, default: "" },
    metode: { type: String, default: "" },
    path: { type: String, default: "" },
    ip: { type: String, default: "" },
    userAgent: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

AuditLogSchema.index({ createdAt: -1 });
AuditLogSchema.index({ level: 1, createdAt: -1 });
AuditLogSchema.index({ kategori: 1, status: 1, aktorUsername: 1, createdAt: -1 });

const AuditLog = models.AuditLog || model<IAuditLog>("AuditLog", AuditLogSchema);

export default AuditLog;
