import { stat } from "fs/promises";
import path from "path";
import User from "@/models/User";
import { ukuranBerkas } from "@/lib/berkas";
// Daftarkan model yang dipakai populate() agar tidak error "Schema hasn't been registered"
import "@/models/Kelas";
import "@/models/Subject";
import HasilUjian from "@/models/HasilUjian";
import Ujian from "@/models/Ujian";
import { soalTerurut, hitungUlang } from "@/lib/ujian";

/** Nilai minimal kelulusan (KKM). Ubah di sini jika sekolah memakai angka lain. */
export const KKM = 75;

export function round1(n: number) {
  return Math.round(n * 10) / 10;
}

/** Ambil data siswa yang sedang login beserta kelasnya. */
export async function getSiswa(userId: string) {
  const siswa: any = await User.findById(userId)
    .select("name username kelas")
    .populate("kelas", "namaKelas tahunAjaran");
  return siswa;
}

export function kelasIdOf(siswa: any): string | null {
  if (!siswa?.kelas) return null;
  return (siswa.kelas._id ?? siswa.kelas).toString();
}

/** Nama mata pelajaran: dari Subject bila ada, jika tidak dari mataPelajaran guru. */
export function mapelOf(item: any): string {
  return (
    item?.subject?.nama ||
    item?.guru?.mataPelajaran ||
    "Umum"
  );
}

export function formatSize(bytes: number) {
  if (!bytes) return "-";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Ekstensi + ukuran file unggahan (GridFS; file lama di disk lokal). */
export async function fileMeta(fileUrl?: string) {
  if (!fileUrl) return { ext: "", size: 0, sizeLabel: "-" };
  const ext = (fileUrl.split(".").pop() || "").toUpperCase();
  let size = 0;
  if (fileUrl.startsWith("/api/files/") || fileUrl.startsWith("/uploads/")) {
    const safe = path.basename(fileUrl);
    const diDatabase = await ukuranBerkas("uploads", safe);
    if (diDatabase !== null) size = diDatabase;
    else for (const dir of [
      path.join(process.cwd(), "storage", "uploads"),
      path.join(process.cwd(), "public", "uploads"),
    ]) {
      try {
        size = (await stat(path.join(dir, safe))).size;
        break;
      } catch {
        size = 0;
      }
    }
  }
  return { ext, size, sizeLabel: formatSize(size) };
}

/* ---------------------------- Logika ujian ---------------------------- */

/** Batas waktu pengerjaan = mulai + durasi, tetapi tidak melewati tanggalSelesai ujian. */
export function batasAkhir(ujian: any, hasil: any): Date {
  const durasiMs = (ujian.durasiMenit ?? 90) * 60 * 1000;
  let batas = new Date(new Date(hasil.mulaiAt).getTime() + durasiMs);
  if (ujian.tanggalSelesai) {
    const tutup = new Date(ujian.tanggalSelesai);
    if (tutup < batas) batas = tutup;
  }
  return batas;
}

/** Hitung skor lalu tandai hasil ujian sebagai selesai. */
export async function finalizeHasil(hasil: any, ujian: any) {
  if (hasil.status === "Selesai") return hasil;

  const soalList = await soalTerurut(ujian._id.toString());
  hitungUlang(hasil, soalList);
  hasil.status = "Selesai";
  const batas = batasAkhir(ujian, hasil);
  hasil.selesaiAt = new Date() > batas ? batas : new Date();
  await hasil.save();
  return hasil;
}

/** Jika waktu ujian sudah habis, otomatis diselesaikan. */
export async function ensureFinalized(hasil: any, ujian: any) {
  if (!hasil || hasil.status === "Selesai") return hasil;
  const habis =
    new Date() >= batasAkhir(ujian, hasil) || ujian.status === "Selesai";
  if (habis) await finalizeHasil(hasil, ujian);
  return hasil;
}

/**
 * Selesaikan semua pengerjaan yang waktunya sudah habis tetapi belum ditutup.
 * Sebelumnya hasil baru ditutup saat siswa membuka halamannya lagi, sehingga siswa yang
 * waktunya habis (mis. menutup browser) tidak muncul di koreksi guru dan rekap nilai.
 * Dipanggil sebelum guru/Kurikulum membaca hasil. Opsional dipersempit per ujian / per siswa.
 */
export async function selesaikanKadaluarsa(
  ujianIds?: unknown[],
  siswaId?: string
): Promise<number> {
  const filter: Record<string, any> = { status: "Berlangsung" };
  if (ujianIds) filter.ujian = { $in: ujianIds };
  if (siswaId) filter.siswa = siswaId;

  const berlangsung: any[] = await HasilUjian.find(filter).limit(500);
  if (berlangsung.length === 0) return 0;

  const ujianList: any[] = await Ujian.find({
    _id: { $in: Array.from(new Set(berlangsung.map((h) => h.ujian.toString()))) },
  });
  const ujianMap = new Map<string, any>(ujianList.map((u) => [u._id.toString(), u]));

  let ditutup = 0;
  for (const h of berlangsung) {
    const u = ujianMap.get(h.ujian.toString());
    if (!u) continue;
    try {
      await ensureFinalized(h, u);
      if (h.status === "Selesai") ditutup++;
    } catch {
      /* ditutup bersamaan oleh permintaan lain: abaikan, akan terbaca di muat berikutnya */
    }
  }
  return ditutup;
}

export async function findHasil(ujianId: string, siswaId: string) {
  return HasilUjian.findOne({ ujian: ujianId, siswa: siswaId });
}
