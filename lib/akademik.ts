import { isValidObjectId } from "mongoose";
import Kelas from "@/models/Kelas";
import User from "@/models/User";
import Jadwal from "@/models/Jadwal";
import Subject from "@/models/Subject";

/** Hari sekolah: Senin (1) sampai Jumat (5). */
export const HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"] as const;

/** Ketentuan akademik. Ubah angka di sini bila sekolah memakai aturan lain. */
export const MAX_MAPEL_GURU = 2; // satu guru boleh mengampu paling banyak 2 mapel
export const DEFAULT_MAX_KELAS = 6; // batas jumlah kelas yang diajar bila belum diatur admin
export const DEFAULT_KAPASITAS_KELAS = 36; // kapasitas siswa per kelas bila belum diatur
export const MAX_KAPASITAS_KELAS = 100;
export const MAX_KELAS_LIMIT = 30; // batas atas isian "maks kelas" guru

const re = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function toMenit(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function jamValid(hhmm: unknown): hhmm is string {
  return typeof hhmm === "string" && re.test(hhmm);
}

export const idValid = (id: unknown): id is string =>
  typeof id === "string" && isValidObjectId(id);

/** Ubah input angka jadi integer dalam rentang, atau null bila tidak valid. */
export function angkaDalamRentang(v: unknown, min: number, max: number): number | null {
  if (v === "" || v === null || v === undefined) return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) return null;
  return n;
}

/** Jumlah kelas yang diajar seorang guru (kelas yang memuat guru ini sebagai guru pengajar). */
export async function jumlahKelasGuru(guruId: string, kecualiKelasId?: string) {
  const filter: Record<string, unknown> = { guruPengajar: guruId };
  if (kecualiKelasId) filter._id = { $ne: kecualiKelasId };
  return Kelas.countDocuments(filter);
}

/**
 * Pastikan menambahkan guru-guru ini ke sebuah kelas tidak melewati batas kelas mereka.
 * Mengembalikan pesan error, atau null bila aman.
 */
export async function cekKapasitasGuru(
  guruIds: string[],
  kelasId?: string
): Promise<string | null> {
  if (guruIds.length === 0) return null;
  const gurus: any[] = await User.find({ _id: { $in: guruIds }, role: "guru" }).select(
    "name maxKelas"
  );
  for (const g of gurus) {
    const sekarang = await jumlahKelasGuru(g._id.toString(), kelasId);
    const batas = g.maxKelas ?? DEFAULT_MAX_KELAS;
    if (sekarang + 1 > batas) {
      return `${g.name} sudah mengajar ${sekarang} kelas (batas ${batas} kelas). Naikkan batasnya di Kelola Guru atau lepaskan dari kelas lain.`;
    }
  }
  return null;
}

/** Satu guru hanya boleh menjadi wali satu kelas. */
export async function cekWaliKelas(waliId: string, kecualiKelasId?: string): Promise<string | null> {
  if (!waliId) return null;
  const filter: Record<string, unknown> = { waliKelas: waliId };
  if (kecualiKelasId) filter._id = { $ne: kecualiKelasId };
  const lain: any = await Kelas.findOne(filter).select("namaKelas");
  if (lain) return `Guru ini sudah menjadi wali kelas ${lain.namaKelas}. Satu guru hanya boleh menjadi wali satu kelas.`;
  return null;
}

/** Sisa tempat di kelas (kapasitas - siswa saat ini). `kecualiSiswaId` dipakai saat memindah siswa. */
export async function sisaKursi(kelasId: string, kecualiSiswaId?: string) {
  const kelas: any = await Kelas.findById(kelasId).select("kapasitas namaKelas");
  if (!kelas) return null;
  const filter: Record<string, unknown> = { role: "siswa", kelas: kelasId };
  if (kecualiSiswaId) filter._id = { $ne: kecualiSiswaId };
  const terisi = await User.countDocuments(filter);
  const kapasitas = kelas.kapasitas ?? DEFAULT_KAPASITAS_KELAS;
  return { namaKelas: kelas.namaKelas as string, kapasitas, terisi, sisa: kapasitas - terisi };
}

/** Pesan error bila kelas sudah penuh, selain itu null. */
export async function cekKelasPenuh(kelasId: string, kecualiSiswaId?: string): Promise<string | null> {
  if (!kelasId) return null;
  if (!idValid(kelasId)) return "Kelas tidak valid";
  const info = await sisaKursi(kelasId, kecualiSiswaId);
  if (!info) return "Kelas tidak ditemukan";
  if (info.sisa <= 0) {
    return `Kelas ${info.namaKelas} sudah penuh (${info.terisi}/${info.kapasitas} siswa).`;
  }
  return null;
}

/** Simpan teks gabungan nama mapel di profil guru supaya tampilan/fitur lama tetap jalan. */
export async function namaMapelGabungan(mapelIds: string[]): Promise<string> {
  if (mapelIds.length === 0) return "";
  const list: any[] = await Subject.find({ _id: { $in: mapelIds } }).select("nama");
  const map = new Map(list.map((s) => [s._id.toString(), s.nama as string]));
  return mapelIds.map((id) => map.get(id)).filter(Boolean).join(", ");
}

/**
 * Cek bentrok jadwal: guru yang sama tidak boleh mengajar di dua tempat pada jam beririsan,
 * dan satu kelas tidak boleh punya dua pelajaran pada jam beririsan.
 */
export async function cekBentrokJadwal(opts: {
  kelas: string;
  guru: string;
  hari: number;
  jamMulai: string;
  jamSelesai: string;
  kecualiId?: string;
}): Promise<string | null> {
  const { kelas, guru, hari, jamMulai, jamSelesai, kecualiId } = opts;
  const mulai = toMenit(jamMulai);
  const selesai = toMenit(jamSelesai);

  const filter: Record<string, unknown> = { hari, $or: [{ kelas }, { guru }] };
  if (kecualiId) filter._id = { $ne: kecualiId };
  const ada: any[] = await Jadwal.find(filter)
    .populate("subject", "nama")
    .populate("guru", "name")
    .populate("kelas", "namaKelas");

  for (const j of ada) {
    const m = toMenit(j.jamMulai);
    const s = toMenit(j.jamSelesai);
    if (mulai < s && m < selesai) {
      const kelasSama = j.kelas?._id?.toString() === kelas;
      const rentang = `${j.jamMulai}–${j.jamSelesai}`;
      if (kelasSama) {
        return `Bentrok: kelas ${j.kelas?.namaKelas} sudah punya ${j.subject?.nama} (${j.guru?.name}) pada ${rentang}.`;
      }
      return `Bentrok: ${j.guru?.name} sudah mengajar ${j.subject?.nama} di kelas ${j.kelas?.namaKelas} pada ${rentang}.`;
    }
  }
  return null;
}

/** Rapikan daftar id mapel dari body (maks 2, harus ada di database). */
export async function bacaMapel(raw: unknown): Promise<{ ids: string[] } | { error: string }> {
  const ids = Array.from(new Set(Array.isArray(raw) ? raw.map(String) : []));
  if (ids.length > MAX_MAPEL_GURU) {
    return { error: `Satu guru maksimal mengampu ${MAX_MAPEL_GURU} mata pelajaran` };
  }
  if (ids.some((id) => !idValid(id))) return { error: "Mata pelajaran tidak valid" };
  if (ids.length > 0 && (await Subject.countDocuments({ _id: { $in: ids } })) !== ids.length) {
    return { error: "Ada mata pelajaran yang tidak ditemukan" };
  }
  return { ids };
}

/**
 * Validasi isian kelas dari admin (kapasitas, wali, guru pengajar).
 * `kelasId` diisi saat mengedit. Mengembalikan data bersih atau pesan error.
 */
export async function validasiKelas(
  body: any,
  kelasId?: string
): Promise<
  | { error: string }
  | { data: { namaKelas: string; waliKelas: string | null; guruPengajar: string[]; tahunAjaran: string; kapasitas: number } }
> {
  const namaKelas = String(body?.namaKelas || "").trim();
  if (!namaKelas) return { error: "Nama kelas wajib diisi" };
  if (namaKelas.length > 60) return { error: "Nama kelas terlalu panjang (maks 60 karakter)" };

  const kapasitas = angkaDalamRentang(body?.kapasitas ?? DEFAULT_KAPASITAS_KELAS, 1, MAX_KAPASITAS_KELAS);
  if (kapasitas === null) return { error: `Kapasitas harus angka 1–${MAX_KAPASITAS_KELAS}` };

  const waliKelas = body?.waliKelas ? String(body.waliKelas) : null;
  const guruPengajar = Array.from(
    new Set(Array.isArray(body?.guruPengajar) ? body.guruPengajar.map(String) : [])
  ) as string[];
  if ((waliKelas && !idValid(waliKelas)) || guruPengajar.some((g) => !idValid(g))) {
    return { error: "Guru tidak valid" };
  }

  const semuaGuru = Array.from(new Set([...(waliKelas ? [waliKelas] : []), ...guruPengajar]));
  if (semuaGuru.length > 0) {
    const ada = await User.countDocuments({ _id: { $in: semuaGuru }, role: "guru" });
    if (ada !== semuaGuru.length) return { error: "Ada guru yang tidak ditemukan" };
  }

  // Nama kelas tidak boleh kembar (tanpa membedakan huruf besar/kecil)
  const kembar = await Kelas.findOne({
    namaKelas: new RegExp(`^${namaKelas.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    ...(kelasId ? { _id: { $ne: kelasId } } : {}),
  }).select("_id");
  if (kembar) return { error: "Nama kelas sudah dipakai" };

  if (waliKelas) {
    const e = await cekWaliKelas(waliKelas, kelasId);
    if (e) return { error: e };
  }

  if (kelasId) {
    // Kapasitas tidak boleh di bawah jumlah siswa yang sudah ada
    const terisi = await User.countDocuments({ role: "siswa", kelas: kelasId });
    if (kapasitas < terisi) {
      return { error: `Kelas sudah berisi ${terisi} siswa, kapasitas tidak boleh di bawah itu` };
    }
  }

  // Batas kelas guru hanya dicek untuk guru yang BARU ditambahkan ke kelas ini
  let baru = guruPengajar;
  if (kelasId) {
    const lama: any = await Kelas.findById(kelasId).select("guruPengajar");
    const lamaSet = new Set((lama?.guruPengajar || []).map((g: any) => g.toString()));
    baru = guruPengajar.filter((g) => !lamaSet.has(g));

    // Guru yang dilepas tidak boleh masih punya jadwal di kelas ini
    const dilepas = Array.from(lamaSet).filter((g) => !guruPengajar.includes(g as string));
    if (dilepas.length > 0) {
      const j: any = await Jadwal.findOne({ kelas: kelasId, guru: { $in: dilepas } }).populate("guru", "name");
      if (j) return { error: `${j.guru?.name} masih punya jadwal di kelas ini. Hapus jadwalnya dulu.` };
    }
  }
  const penuh = await cekKapasitasGuru(baru, kelasId);
  if (penuh) return { error: penuh };

  return {
    data: { namaKelas, waliKelas, guruPengajar, tahunAjaran: String(body?.tahunAjaran || "").trim(), kapasitas },
  };
}
