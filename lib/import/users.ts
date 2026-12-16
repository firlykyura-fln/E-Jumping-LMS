import bcrypt from "bcryptjs";
import User from "@/models/User";
import { Gagal, ImportRow } from "@/lib/import/core";

export const MIN_PASSWORD = 6;

/** Cek bagian umum untuk siswa & guru: nama, username, password, email. Mengembalikan pesan error atau undefined. */
export function cekAkun(row: ImportRow): string | undefined {
  if (!row.name) return "Nama kosong";
  if (!row.username) return "Username kosong";
  if (/\s/.test(row.username)) return "Username tidak boleh mengandung spasi";
  if (!row.password) return "Password kosong";
  if (row.password.length < MIN_PASSWORD) return `Password minimal ${MIN_PASSWORD} karakter`;
  return undefined;
}

export const cekEmail = (email: string) =>
  email && !/^\S+@\S+\.\S+$/.test(email) ? "Format email tidak valid" : undefined;

/** Rapikan spasi pada semua field teks. */
export function trimRow(r: ImportRow, fields: string[], keepPassword = true): ImportRow {
  const out: ImportRow = { ...r, error: undefined };
  fields.forEach((f) => {
    if (f === "password" && keepPassword) return; // password tidak di-trim
    out[f] = String(r[f] ?? "").trim();
  });
  return out;
}

/** Username yang sudah ada di database dari kumpulan baris. */
export async function usernameTerdaftar(rows: ImportRow[]) {
  const list: any[] = await User.find({
    username: { $in: rows.map((r) => r.username).filter(Boolean) },
  }).select("username");
  return new Set(list.map((u) => u.username));
}

/** Simpan akun (siswa / guru). `extra` menambahkan field khusus per baris. */
export async function simpanAkun(
  rows: ImportRow[],
  role: "siswa" | "guru",
  extra: (r: ImportRow) => Record<string, any>
): Promise<{ berhasil: number; gagal: Gagal[] }> {
  const docs: any[] = [];
  for (let i = 0; i < rows.length; i += 25) {
    const chunk = rows.slice(i, i + 25);
    const hashed = await Promise.all(chunk.map((r) => bcrypt.hash(r.password, 10)));
    chunk.forEach((r, j) =>
      docs.push({
        name: r.name,
        username: r.username,
        password: hashed[j],
        email: r.email || undefined,
        role,
        ...extra(r),
        _baris: r.baris,
      })
    );
  }

  const gagal: Gagal[] = [];
  let berhasil = 0;
  try {
    const inserted = await User.insertMany(
      docs.map(({ _baris, ...d }) => d),
      { ordered: false }
    );
    berhasil = inserted.length;
  } catch (e: any) {
    // sebagian gagal (mis. username diambil bersamaan); sisanya tetap tersimpan
    berhasil = e?.insertedDocs?.length ?? e?.result?.insertedCount ?? 0;
    const errs: any[] = e?.writeErrors ?? [];
    errs.forEach((we) => {
      const d = docs[we.index ?? we.err?.index];
      if (d) gagal.push({ baris: d._baris, label: d.username, alasan: "Username sudah terdaftar" });
    });
  }
  return { berhasil, gagal };
}
