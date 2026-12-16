import Jadwal from "@/models/Jadwal";
import Kelas from "@/models/Kelas";
import User from "@/models/User";
import Subject from "@/models/Subject";
import { cekBentrokJadwal, cekKapasitasGuru, idValid, jamValid, toMenit } from "@/lib/akademik";

export interface JadwalItem {
  _id: string;
  hari: number;
  jamMulai: string;
  jamSelesai: string;
  ruang: string;
  mapel: { _id: string; nama: string } | null;
  guru: { _id: string; name: string } | null;
  kelas: { _id: string; namaKelas: string } | null;
}

/** Ambil jadwal sesuai filter, sudah dirapikan & diurutkan (hari lalu jam mulai). */
export async function ambilJadwal(filter: Record<string, unknown>): Promise<JadwalItem[]> {
  const list: any[] = await Jadwal.find(filter)
    .populate("subject", "nama")
    .populate("guru", "name")
    .populate("kelas", "namaKelas");

  const data = list.map((j) => ({
    _id: j._id.toString(),
    hari: j.hari,
    jamMulai: j.jamMulai,
    jamSelesai: j.jamSelesai,
    ruang: j.ruang || "",
    mapel: j.subject ? { _id: j.subject._id.toString(), nama: j.subject.nama } : null,
    guru: j.guru ? { _id: j.guru._id.toString(), name: j.guru.name } : null,
    kelas: j.kelas ? { _id: j.kelas._id.toString(), namaKelas: j.kelas.namaKelas } : null,
  }));

  data.sort((a, b) => a.hari - b.hari || a.jamMulai.localeCompare(b.jamMulai));
  return data;
}

/** Validasi isian jadwal. Mengembalikan data bersih, atau pesan error. */
export async function validasiJadwal(
  body: any,
  kecualiId?: string
): Promise<{ error: string } | { data: any; tambahGuruKeKelas: boolean }> {
  const { kelas, subject, guru } = body || {};
  const hari = Number(body?.hari);
  const jamMulai = body?.jamMulai;
  const jamSelesai = body?.jamSelesai;
  const ruang = String(body?.ruang || "").trim().slice(0, 40);

  if (!idValid(kelas) || !idValid(subject) || !idValid(guru)) {
    return { error: "Kelas, mata pelajaran, dan guru wajib dipilih" };
  }
  if (!Number.isInteger(hari) || hari < 1 || hari > 5) {
    return { error: "Hari harus Senin sampai Jumat" };
  }
  if (!jamValid(jamMulai) || !jamValid(jamSelesai)) {
    return { error: "Format jam tidak valid (gunakan HH:MM)" };
  }
  if (toMenit(jamMulai) >= toMenit(jamSelesai)) {
    return { error: "Jam selesai harus setelah jam mulai" };
  }

  const [kelasDoc, guruDoc, subjectDoc]: any[] = await Promise.all([
    Kelas.findById(kelas).select("namaKelas guruPengajar"),
    User.findOne({ _id: guru, role: "guru" }).select("name mapel"),
    Subject.findById(subject).select("nama"),
  ]);
  if (!kelasDoc) return { error: "Kelas tidak ditemukan" };
  if (!guruDoc) return { error: "Guru tidak ditemukan" };
  if (!subjectDoc) return { error: "Mata pelajaran tidak ditemukan" };

  const mengampu = (guruDoc.mapel || []).some((m: any) => m.toString() === subject);
  if (!mengampu) {
    return { error: `${guruDoc.name} tidak mengampu ${subjectDoc.nama}. Atur mapel guru di Kelola Guru.` };
  }

  const bentrok = await cekBentrokJadwal({ kelas, guru, hari, jamMulai, jamSelesai, kecualiId });
  if (bentrok) return { error: bentrok };

  const sudahDiKelas = (kelasDoc.guruPengajar || []).some((g: any) => g.toString() === guru);
  if (!sudahDiKelas) {
    const penuh = await cekKapasitasGuru([guru], kelas);
    if (penuh) return { error: penuh };
  }

  return {
    data: { kelas, subject, guru, hari, jamMulai, jamSelesai, ruang },
    tambahGuruKeKelas: !sudahDiKelas,
  };
}

