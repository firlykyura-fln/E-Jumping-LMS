import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";
import Ujian from "@/models/Ujian";
import HasilUjian from "@/models/HasilUjian";
import { KKM, mapelOf, round1, selesaikanKadaluarsa } from "@/lib/siswa";
import { TIPE_KUIS } from "@/lib/ujian";
import { filterPeriode } from "@/lib/semester";

export interface NilaiMapel {
  mapel: string;
  nilaiTugas: number | null;
  nilaiUjian: number | null;
  nilaiAkhir: number | null;
  status: "Lulus" | "Belum Lulus" | "-";
}

const avg = (arr: number[]) =>
  arr.length ? round1(arr.reduce((a, b) => a + b, 0) / arr.length) : null;

/**
 * Rekap nilai per mata pelajaran.
 * - Nilai tugas (harian) = rata-rata nilai tugas dan kuis.
 * - Nilai ujian = rata-rata UTS, UAS, dan Ulangan Harian.
 * - Nilai akhir = rata-rata (nilai tugas, nilai ujian) yang tersedia (bobot 50:50).
 *
 * Dipakai oleh guru, Kurikulum, dan Kepala Sekolah. Siswa tidak melihat angka nilai.
 * `periode` (mis. "2026-1") menyaring ke satu semester; kosong = semua semester.
 */
export async function hitungNilaiSiswa(
  siswaId: string,
  kelasId: string | null,
  opsi: { periode?: string | null } = {}
) {
  if (!kelasId) {
    return { rekap: [] as NilaiMapel[], rataRata: 0, totalMapel: 0, totalLulus: 0 };
  }

  const [tugasList, ujianList]: any[] = await Promise.all([
    Assignment.find({ kelas: kelasId, ...filterPeriode("deadline", opsi.periode) })
      .populate("subject", "nama")
      .populate("guru", "mataPelajaran"),
    Ujian.find({
      kelas: kelasId,
      status: { $ne: "Draft" },
      ...filterPeriode("tanggalMulai", opsi.periode),
    })
      .populate("subject", "nama")
      .populate("guru", "mataPelajaran"),
  ]);

  // Tutup pengerjaan yang waktunya sudah habis supaya ikut terhitung.
  await selesaikanKadaluarsa(
    ujianList.map((u: any) => u._id),
    siswaId
  );

  const [submissions, hasilList]: any[] = await Promise.all([
    Submission.find({
      siswa: siswaId,
      assignment: { $in: tugasList.map((t: any) => t._id) },
      nilai: { $ne: null },
    }),
    HasilUjian.find({
      siswa: siswaId,
      status: "Selesai",
      perluKoreksi: { $ne: true }, // tunggu essay dinilai guru dulu
      ujian: { $in: ujianList.map((u: any) => u._id) },
    }),
  ]);

  const tugasMap = new Map<string, string>();
  tugasList.forEach((t: any) => tugasMap.set(t._id.toString(), mapelOf(t)));
  const ujianMap = new Map<string, string>();
  const kuisIds = new Set<string>();
  ujianList.forEach((u: any) => {
    ujianMap.set(u._id.toString(), mapelOf(u));
    if (u.tipeUjian === TIPE_KUIS) kuisIds.add(u._id.toString());
  });

  const nilaiTugas: Record<string, number[]> = {};
  const nilaiUjian: Record<string, number[]> = {};
  const semuaMapel = new Set<string>();

  tugasMap.forEach((m) => semuaMapel.add(m));
  ujianMap.forEach((m) => semuaMapel.add(m));

  submissions.forEach((s: any) => {
    const m = tugasMap.get(s.assignment.toString());
    if (m && typeof s.nilai === "number") (nilaiTugas[m] ||= []).push(s.nilai);
  });
  hasilList.forEach((h: any) => {
    const m = ujianMap.get(h.ujian.toString());
    if (!m) return;
    // kuis = nilai harian (digabung dengan tugas), selain itu = nilai ujian
    if (kuisIds.has(h.ujian.toString())) (nilaiTugas[m] ||= []).push(h.skor);
    else (nilaiUjian[m] ||= []).push(h.skor);
  });

  const rekap: NilaiMapel[] = Array.from(semuaMapel)
    .sort()
    .map((mapel) => {
      const nt = avg(nilaiTugas[mapel] || []);
      const nu = avg(nilaiUjian[mapel] || []);
      const komponen = [nt, nu].filter((n): n is number => n !== null);
      const akhir = komponen.length ? round1(komponen.reduce((a, b) => a + b, 0) / komponen.length) : null;
      return {
        mapel,
        nilaiTugas: nt,
        nilaiUjian: nu,
        nilaiAkhir: akhir,
        status: akhir === null ? "-" : akhir >= KKM ? "Lulus" : "Belum Lulus",
      };
    });

  const dinilai = rekap.filter((r) => r.nilaiAkhir !== null);
  return {
    rekap,
    rataRata: dinilai.length
      ? round1(dinilai.reduce((a, b) => a + (b.nilaiAkhir as number), 0) / dinilai.length)
      : 0,
    totalMapel: rekap.length,
    totalLulus: rekap.filter((r) => r.status === "Lulus").length,
  };
}
