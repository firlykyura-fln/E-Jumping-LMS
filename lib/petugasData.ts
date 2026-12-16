import User from "@/models/User";
import Kelas from "@/models/Kelas";
import Proyek from "@/models/Proyek";
import { hitungNilaiSiswa } from "@/lib/siswaNilai";

export const idStr = (v: any) => (v?._id ?? v)?.toString() ?? "";

/** Daftar guru beserta kelas yang diampu (sebagai wali atau guru pengajar). */
export async function daftarGuruDenganKelas() {
  const [guruList, kelasList]: any[] = await Promise.all([
    User.find({ role: "guru" }).select("name username mataPelajaran").sort({ name: 1 }),
    Kelas.find().select("namaKelas waliKelas guruPengajar").sort({ namaKelas: 1 }),
  ]);

  return guruList.map((g: any) => {
    const gid = g._id.toString();
    const kelas = kelasList
      .filter(
        (k: any) =>
          idStr(k.waliKelas) === gid ||
          (k.guruPengajar || []).some((p: any) => idStr(p) === gid)
      )
      .map((k: any) => ({ _id: k._id.toString(), namaKelas: k.namaKelas }));
    return {
      _id: gid,
      name: g.name,
      username: g.username,
      mapel: g.mataPelajaran || "-",
      kelas,
      jumlahKelas: kelas.length,
    };
  });
}

/** Daftar siswa beserta nama kelasnya. */
export async function daftarSiswa() {
  const list: any[] = await User.find({ role: "siswa" })
    .select("name username kelas")
    .populate("kelas", "namaKelas")
    .sort({ name: 1 });
  return list.map((s) => ({
    _id: s._id.toString(),
    name: s.name,
    nis: s.username,
    kelasId: s.kelas ? idStr(s.kelas) : "",
    kelas: s.kelas?.namaKelas || "-",
  }));
}

/** Tambahkan rata-rata nilai ke tiap siswa (diproses per kelompok kecil). */
export async function denganRataRata<T extends { _id: string; kelasId: string }>(
  siswa: T[],
  periode?: string | null // kode semester, mis. "2026-1"; kosong = semua semester
) {
  const hasil: (T & { rataRata: number | null })[] = [];
  const CHUNK = 10;
  for (let i = 0; i < siswa.length; i += CHUNK) {
    const bagian = siswa.slice(i, i + CHUNK);
    const nilai = await Promise.all(
      bagian.map((s) => hitungNilaiSiswa(s._id, s.kelasId || null, { periode }))
    );
    bagian.forEach((s, idx) => {
      const adaNilai = nilai[idx].rekap.some((r) => r.nilaiAkhir !== null);
      hasil.push({ ...s, rataRata: adaNilai ? nilai[idx].rataRata : null });
    });
  }
  return hasil;
}

/** Daftar proyek lengkap dengan nama kelas dan guru. */
export async function daftarProyek(kelasId?: string) {
  const filter: any = kelasId ? { kelas: kelasId } : {};
  const list: any[] = await Proyek.find(filter)
    .populate("kelas", "namaKelas")
    .populate("guru", "name")
    .sort({ createdAt: -1 });
  return list.map((p) => ({
    _id: p._id.toString(),
    judul: p.judul,
    kelasId: idStr(p.kelas),
    kelas: p.kelas?.namaKelas || "-",
    guru: p.guru?.name || "-",
    status: p.status as string,
    deadline: p.deadline ? new Date(p.deadline).toISOString() : null,
    createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : null,
  }));
}

/** Ringkasan proyek per kelas: diberikan, dalam proses, selesai, rasio. */
export function ringkasProyekPerKelas(
  proyek: { kelas: string; status: string }[]
) {
  const map = new Map<string, { kelas: string; total: number; selesai: number }>();
  proyek.forEach((p) => {
    const row = map.get(p.kelas) || { kelas: p.kelas, total: 0, selesai: 0 };
    row.total += 1;
    if (p.status === "Selesai") row.selesai += 1;
    map.set(p.kelas, row);
  });
  return Array.from(map.values())
    .sort((a, b) => a.kelas.localeCompare(b.kelas))
    .map((r) => ({
      kelas: r.kelas,
      diberikan: r.total,
      dalamProses: r.total - r.selesai,
      selesai: r.selesai,
      rasio: r.total ? Math.round((r.selesai / r.total) * 100) : 0,
    }));
}

/** Nama berkas tanpa awalan timestamp dari proses upload. */
export function namaBerkas(fileUrl?: string) {
  if (!fileUrl) return "";
  const base = decodeURIComponent(fileUrl.split("/").pop() || "");
  return base.replace(/^\d{10,}-/, "");
}
