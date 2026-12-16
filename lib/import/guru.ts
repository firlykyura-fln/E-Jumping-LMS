import Subject from "@/models/Subject";
import { ImportEntity } from "@/lib/import/core";
import { DEFAULT_MAX_KELAS, MAX_MAPEL_GURU } from "@/lib/akademik";
import { cekAkun, cekEmail, simpanAkun, trimRow, usernameTerdaftar } from "@/lib/import/users";

const FIELDS = ["name", "username", "password", "mataPelajaran", "email"];

export const guruEntity: ImportEntity = {
  fields: FIELDS,
  aliases: {
    nama: "name",
    "nama guru": "name",
    username: "username",
    nip: "username",
    password: "password",
    "kata sandi": "password",
    "mata pelajaran": "mataPelajaran",
    mapel: "mataPelajaran",
    email: "email",
  },
  required: ["name", "username", "password", "mataPelajaran"],
  requiredMessage:
    "Kolom wajib tidak ditemukan di baris pertama. Pastikan ada kolom: Nama, Username, Password, Mata Pelajaran. Gunakan template yang disediakan.",
  fileName: "template-import-guru.xlsx",

  async validate(input) {
    const terdaftar = await usernameTerdaftar(input);
    const seen = new Set<string>();

    const subjects: any[] = await Subject.find().select("nama");
    const subjMap = new Map<string, { id: string; nama: string }>();
    subjects.forEach((x) => subjMap.set(x.nama.trim().toLowerCase(), { id: x._id.toString(), nama: x.nama }));
    const mapelCtx: Record<number, { ids: string[]; teks: string }> = {};

    // "Matematika, Fisika" -> daftar mapel; mengembalikan pesan error bila ada yang tidak dikenal
    const bacaMapel = (teks: string) => {
      const nama = Array.from(new Set(teks.split(/[,;/|]/).map((t) => t.trim()).filter(Boolean)));
      if (nama.length === 0) return { error: "Mata pelajaran kosong" };
      if (nama.length > MAX_MAPEL_GURU) return { error: `Maksimal ${MAX_MAPEL_GURU} mata pelajaran per guru` };
      const hasil = nama.map((n) => subjMap.get(n.toLowerCase()));
      const hilang = nama.find((_, i) => !hasil[i]);
      if (hilang) return { error: `Mata pelajaran "${hilang}" belum terdaftar (tambahkan di Kelola Mata Pelajaran)` };
      const ok = hasil as { id: string; nama: string }[];
      return { ids: ok.map((m) => m.id), teks: ok.map((m) => m.nama).join(", ") };
    };

    const rows = input.map((r) => {
      const row = trimRow(r, FIELDS);
      row.label = row.username;
      const mp = row.mataPelajaran ? bacaMapel(row.mataPelajaran) : { error: "Mata pelajaran kosong" };
      row.error =
        cekAkun(row) ||
        ("error" in mp ? mp.error : undefined) ||
        cekEmail(row.email) ||
        (terdaftar.has(row.username) ? "Username sudah terdaftar" : undefined) ||
        (seen.has(row.username) ? "Username dobel di file ini" : undefined);
      if (!row.error) {
        seen.add(row.username);
        if (!("error" in mp)) mapelCtx[row.baris] = mp;
      }
      return row;
    });
    return { rows, ctx: mapelCtx };
  },

  save: (rows, mapelCtx) =>
    simpanAkun(rows, "guru", (r) => ({
      mapel: mapelCtx[r.baris].ids,
      mataPelajaran: mapelCtx[r.baris].teks,
      maxKelas: DEFAULT_MAX_KELAS,
    })),

  async buildTemplate(wb) {
    const ws = wb.addWorksheet("Data Guru");
    ws.columns = [
      { header: "Nama", key: "nama", width: 28 },
      { header: "Username", key: "username", width: 18 },
      { header: "Password", key: "password", width: 18 },
      { header: "Mata Pelajaran", key: "mapel", width: 24 },
      { header: "Email", key: "email", width: 28 },
    ];
    ws.getRow(1).font = { bold: true };
    ws.addRow({ nama: "Contoh Guru Satu", username: "guru001", password: "rahasia123", mapel: "Matematika", email: "" });
    ws.addRow({ nama: "Contoh Guru Dua", username: "guru002", password: "rahasia456", mapel: "Bahasa Inggris", email: "guru002@email.com" });
    ws.getColumn("username").numFmt = "@";
    ws.getColumn("password").numFmt = "@";

    const subjects: any[] = await Subject.find().sort({ nama: 1 }).select("nama");
    const wm = wb.addWorksheet("Daftar Mapel");
    wm.columns = [{ header: `Mata Pelajaran (salin persis, maks ${MAX_MAPEL_GURU} dipisah koma)`, key: "m", width: 52 }];
    wm.getRow(1).font = { bold: true };
    subjects.forEach((x) => wm.addRow({ m: x.nama }));
  },
};
