/**
 * Semester sekolah dihitung dari tanggal (tanpa data tambahan di database):
 *  - Ganjil : Juli  - Desember
 *  - Genap  : Januari - Juni
 * Kode periode = "<tahun awal tahun ajaran>-<1|2>", mis. "2026-1" = 2026/2027 Ganjil,
 * "2026-2" = 2026/2027 Genap (Januari-Juni 2027).
 * File ini murni fungsi (tanpa import server) sehingga aman dipakai di browser.
 */
export interface Periode {
  kode: string;
  tahunAjaran: string; // "2026/2027"
  semester: "Ganjil" | "Genap";
  label: string; // "2026/2027 - Ganjil"
}

function buat(tahunAwal: number, sem: 1 | 2): Periode {
  const semester = sem === 1 ? "Ganjil" : "Genap";
  const tahunAjaran = `${tahunAwal}/${tahunAwal + 1}`;
  return { kode: `${tahunAwal}-${sem}`, tahunAjaran, semester, label: `${tahunAjaran} - ${semester}` };
}

export function periodeDari(tanggal: Date = new Date()): Periode {
  const y = tanggal.getFullYear();
  const m = tanggal.getMonth(); // 0 = Januari
  return m >= 6 ? buat(y, 1) : buat(y - 1, 2);
}

export function periodeSekarang(): Periode {
  return periodeDari(new Date());
}

export function parsePeriode(kode?: string | null): Periode | null {
  const m = /^(\d{4})-([12])$/.exec(kode || "");
  return m ? buat(Number(m[1]), Number(m[2]) as 1 | 2) : null;
}

/** Rentang tanggal [gte, lt) sebuah periode. */
export function rentangPeriode(kode?: string | null): { gte: Date; lt: Date } | null {
  const m = /^(\d{4})-([12])$/.exec(kode || "");
  if (!m) return null;
  const y = Number(m[1]);
  return m[2] === "1"
    ? { gte: new Date(y, 6, 1), lt: new Date(y + 1, 0, 1) }
    : { gte: new Date(y + 1, 0, 1), lt: new Date(y + 1, 6, 1) };
}

/** Daftar periode dari yang terbaru (sekarang) ke belakang, default 6 semester. */
export function daftarPeriode(jumlah = 6): Periode[] {
  const out: Periode[] = [];
  let p = periodeSekarang();
  for (let i = 0; i < jumlah; i++) {
    out.push(p);
    const [thn, sem] = p.kode.split("-").map(Number);
    p = sem === 2 ? buat(thn, 1) : buat(thn - 1, 2);
  }
  return out;
}

/**
 * Filter Mongo berdasarkan periode. Memakai `field` (mis. deadline / tanggalMulai);
 * bila field kosong pada data lama, dipakai tanggal dibuat (createdAt).
 * Kode kosong / tidak valid = tanpa filter.
 */
export function filterPeriode(field: string, kode?: string | null): Record<string, any> {
  const r = rentangPeriode(kode);
  if (!r) return {};
  return {
    $or: [
      { [field]: { $gte: r.gte, $lt: r.lt } },
      { [field]: null, createdAt: { $gte: r.gte, $lt: r.lt } },
    ],
  };
}
