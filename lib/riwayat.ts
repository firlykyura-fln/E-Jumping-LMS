import AuditLog from "@/models/AuditLog";

const LEVEL = ["info", "warning", "danger"];
const STATUS = ["berhasil", "ditolak", "gagal"];
const ROLE = ["admin", "guru", "siswa", "petugas", "-"];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Susun filter MongoDB dari query string (hanya nilai yang diizinkan). */
export function buatFilter(sp: URLSearchParams) {
  const f: Record<string, any> = {};

  const level = sp.get("level");
  if (level && LEVEL.includes(level)) f.level = level;

  const status = sp.get("status");
  if (status && STATUS.includes(status)) f.status = status;

  const role = sp.get("role");
  if (role && ROLE.includes(role)) f.aktorRole = role;

  const q = (sp.get("q") || "").trim().slice(0, 80);
  if (q) {
    const re = new RegExp(esc(q), "i");
    f.$or = [
      { aktorNama: re },
      { aktorUsername: re },
      { aksi: re },
      { target: re },
      { ip: re },
    ];
  }

  const from = sp.get("from");
  const to = sp.get("to");
  const valid = (d: string | null) => !!d && /^\d{4}-\d{2}-\d{2}$/.test(d);
  if (valid(from) || valid(to)) {
    f.createdAt = {};
    if (valid(from)) f.createdAt.$gte = new Date(`${from}T00:00:00`);
    if (valid(to)) f.createdAt.$lte = new Date(`${to}T23:59:59.999`);
  }

  return f;
}

export async function ambilStat() {
  const now = Date.now();
  const d1 = new Date(now - 24 * 3600 * 1000);
  const d7 = new Date(now - 7 * 24 * 3600 * 1000);
  const [aktivitas24Jam, ditolak7Hari, loginGagal7Hari] = await Promise.all([
    AuditLog.countDocuments({ createdAt: { $gte: d1 } }),
    AuditLog.countDocuments({ status: "ditolak", createdAt: { $gte: d7 } }),
    AuditLog.countDocuments({ kategori: "auth", status: "gagal", createdAt: { $gte: d7 } }),
  ]);
  return { aktivitas24Jam, ditolak7Hari, loginGagal7Hari };
}
