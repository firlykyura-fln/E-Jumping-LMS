import Soal from "@/models/Soal";
import HasilUjian from "@/models/HasilUjian";

/** Tipe yang dipilih di menu Ujian. */
export const TIPE_UJIAN = ["UTS", "UAS", "Ulangan Harian"] as const;

/**
 * Kuis memakai mesin yang sama dengan ujian (soal PG + essay, timer, koreksi),
 * tetapi dikelola dari Assessment dan dihitung sebagai nilai harian.
 * Kuis disimpan sebagai Ujian dengan tipeUjian = "Kuis".
 */
export const TIPE_KUIS = "Kuis";

export type KategoriUjian = "ujian" | "kuis";

export const parseKategori = (v: unknown): KategoriUjian => (v === "kuis" ? "kuis" : "ujian");

export const isKuis = (u: { tipeUjian?: string } | null | undefined) => u?.tipeUjian === TIPE_KUIS;

/** Filter Mongo untuk memisahkan daftar Ujian dan daftar Kuis. */
export function filterKategori(k: KategoriUjian) {
  return k === "kuis" ? { tipeUjian: TIPE_KUIS } : { tipeUjian: { $ne: TIPE_KUIS } };
}

/** Soal PG selalu di atas, essay selalu di bawah. Di dalam tiap kelompok urutan lama dipertahankan. */
export function urutkanSoal<T extends { tipe?: string; urutan?: number }>(list: T[]): T[] {
  const rank = (s: T) => (s.tipe === "essay" ? 1 : 0);
  return list
    .map((s, i) => ({ s, i }))
    .sort((a, b) => rank(a.s) - rank(b.s) || (a.s.urutan ?? 0) - (b.s.urutan ?? 0) || a.i - b.i)
    .map((x) => x.s);
}

/** Ambil semua soal ujian dalam urutan final (PG dulu, essay terakhir). */
export async function soalTerurut(ujianId: string): Promise<any[]> {
  const list: any[] = await Soal.find({ ujian: ujianId }).sort({ urutan: 1, createdAt: 1 });
  return urutkanSoal(list);
}

/** Tulis ulang nomor urut soal di database: PG dulu, essay terakhir. */
export async function rapikanUrutan(ujianId: string) {
  const list = await soalTerurut(ujianId);
  await Promise.all(
    list.map((s, i) => (s.urutan === i ? null : Soal.updateOne({ _id: s._id }, { $set: { urutan: i } })))
  );
}

/** Sudah ada siswa yang mengerjakan? Kalau ya, soal dikunci supaya nilai tidak kacau. */
export async function sudahDikerjakan(ujianId: string) {
  return (await HasilUjian.countDocuments({ ujian: ujianId })) > 0;
}

/**
 * Hitung ulang skor sebuah hasil ujian.
 * PG: benar = 1 poin. Essay: nilai guru (0-100) / 100. Essay belum dinilai = 0 sementara.
 * Skor akhir = total poin / jumlah soal x 100.
 */
export function hitungUlang(hasil: any, soalList: any[]) {
  const jawabMap = new Map<string, any>();
  hasil.jawaban.forEach((j: any) => jawabMap.set(j.soal.toString(), j));

  let poin = 0;
  let benar = 0;
  let salah = 0;
  let kosong = 0;
  let perluKoreksi = false;

  soalList.forEach((s) => {
    const j = jawabMap.get(s._id.toString());
    const isi = (j?.jawaban ?? "").toString().trim();
    if (s.tipe === "essay") {
      if (!isi) {
        kosong++;
      } else if (typeof j?.nilai === "number") {
        poin += Math.min(100, Math.max(0, j.nilai)) / 100;
      } else {
        perluKoreksi = true;
      }
      return;
    }
    if (!isi) kosong++;
    else if (isi === s.jawabanBenar) {
      benar++;
      poin += 1;
    } else salah++;
  });

  const total = soalList.length;
  hasil.benar = benar;
  hasil.salah = salah;
  hasil.kosong = kosong;
  hasil.total = total;
  hasil.perluKoreksi = perluKoreksi;
  hasil.skor = total > 0 ? Math.round((poin / total) * 100) : 0;
}

export const LABEL_PILIHAN = ["A", "B", "C", "D", "E"];

/**
 * Bersihkan & validasi satu soal dari klien/Excel.
 * PG: minimal 2 pilihan terisi dan kunci harus salah satunya. Essay: tanpa pilihan/kunci.
 */
export function bersihkanSoal(
  raw: any
): { error: string } | { data: { tipe: "pg" | "essay"; pertanyaan: string; pilihan: { label: string; teks: string }[]; jawabanBenar: string } } {
  const tipe = raw?.tipe === "essay" ? "essay" : "pg";
  const pertanyaan = String(raw?.pertanyaan ?? "").trim();
  if (!pertanyaan) return { error: "Pertanyaan kosong" };

  if (tipe === "essay") return { data: { tipe, pertanyaan, pilihan: [], jawabanBenar: "" } };

  const pilihan = (Array.isArray(raw?.pilihan) ? raw.pilihan : [])
    .map((p: any) => ({ label: String(p?.label ?? "").trim().toUpperCase(), teks: String(p?.teks ?? "").trim() }))
    .filter((p: any) => p.label && p.teks);
  if (pilihan.length < 2) return { error: "Soal pilihan ganda minimal punya 2 pilihan terisi" };

  const jawabanBenar = String(raw?.jawabanBenar ?? "").trim().toUpperCase();
  if (!pilihan.some((p: any) => p.label === jawabanBenar)) {
    return { error: "Kunci jawaban harus salah satu pilihan yang terisi" };
  }
  return { data: { tipe, pertanyaan, pilihan, jawabanBenar } };
}
