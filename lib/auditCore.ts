import { connectDB } from "@/lib/mongodb";
import AuditLog, { KategoriLog, LevelLog, StatusLog } from "@/models/AuditLog";

export interface CatatInput {
  aktorId?: string | null;
  aktorNama?: string;
  aktorUsername?: string;
  aktorRole?: string;
  aktorJabatan?: string;
  aksi: string;
  kategori: KategoriLog;
  entitas?: string;
  level?: LevelLog;
  status?: StatusLog;
  target?: string;
  detail?: string;
  metode?: string;
  path?: string;
  ip?: string;
  userAgent?: string;
}

/** Catat satu aktivitas. Tidak pernah melempar error supaya tidak mengganggu proses utama. */
export async function catatLog(input: CatatInput) {
  try {
    await connectDB();
    await AuditLog.create({
      aktor: input.aktorId || null,
      aktorNama: (input.aktorNama || "Tidak dikenal").slice(0, 100),
      aktorUsername: (input.aktorUsername || "").slice(0, 100),
      aktorRole: input.aktorRole || "-",
      aktorJabatan: input.aktorJabatan || "",
      aksi: input.aksi.slice(0, 300),
      kategori: input.kategori,
      entitas: input.entitas || "",
      level: input.level || "info",
      status: input.status || "berhasil",
      target: (input.target || "").slice(0, 300),
      detail: (input.detail || "").slice(0, 500),
      metode: input.metode || "",
      path: (input.path || "").slice(0, 300),
      ip: input.ip || "",
      userAgent: (input.userAgent || "").slice(0, 300),
    });
  } catch (e) {
    console.error("[audit] gagal mencatat riwayat:", e);
  }
}

type HeaderLike = { get(name: string): string | null } | Record<string, any> | undefined | null;

function ambil(h: HeaderLike, nama: string): string {
  if (!h) return "";
  if (typeof (h as any).get === "function") return (h as any).get(nama) || "";
  const v = (h as Record<string, any>)[nama];
  return Array.isArray(v) ? v[0] || "" : v || "";
}

/** Ambil alamat IP dan browser dari header permintaan. */
export function infoKlien(headers: HeaderLike) {
  const xff = ambil(headers, "x-forwarded-for");
  const ip = (xff.split(",")[0] || ambil(headers, "x-real-ip") || "").trim();
  return { ip, userAgent: ambil(headers, "user-agent") };
}
