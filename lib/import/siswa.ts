import Kelas from "@/models/Kelas";
import User from "@/models/User";
import { DEFAULT_KAPASITAS_KELAS } from "@/lib/akademik";
import { ImportEntity, ImportRow } from "@/lib/import/core";
import { cekAkun, cekEmail, simpanAkun, trimRow, usernameTerdaftar } from "@/lib/import/users";

const FIELDS = ["name", "username", "password", "kelas", "email"];

export const siswaEntity: ImportEntity = {
  fields: FIELDS,
  aliases: {
    nama: "name",
    "nama siswa": "name",
    username: "username",
    nis: "username",
    nisn: "username",
    password: "password",
    "kata sandi": "password",
    kelas: "kelas",
    "nama kelas": "kelas",
    email: "email",
  },
  required: ["name", "username", "password", "kelas"],
  requiredMessage:
    "Kolom wajib tidak ditemukan di baris pertama. Pastikan ada kolom: Nama, Username, Password, Kelas. Gunakan template yang disediakan.",
  fileName: "template-import-siswa.xlsx",

  async validate(input) {
    const kelasList: any[] = await Kelas.find().select("namaKelas kapasitas");
    const kelasMap = new Map<string, string>();
    kelasList.forEach((k) => kelasMap.set(k.namaKelas.trim().toLowerCase(), k._id.toString()));

    // Sisa tempat per kelas = kapasitas - siswa yang sudah ada
    const terisi: any[] = await User.aggregate([
      { $match: { role: "siswa", kelas: { $ne: null } } },
      { $group: { _id: "$kelas", n: { $sum: 1 } } },
    ]);
    const terisiMap = new Map<string, number>(terisi.map((t) => [String(t._id), t.n]));
    const sisa = new Map<string, number>();
    kelasList.forEach((k) =>
      sisa.set(k._id.toString(), (k.kapasitas ?? DEFAULT_KAPASITAS_KELAS) - (terisiMap.get(k._id.toString()) || 0))
    );

    const terdaftar = await usernameTerdaftar(input);
    const seen = new Set<string>();
    const kelasId: Record<number, string> = {};

    const rows = input.map((r) => {
      const row = trimRow(r, FIELDS);
      row.label = row.username;
      row.error =
        cekAkun(row) ||
        (!row.kelas ? "Kelas kosong" : undefined) ||
        (!kelasMap.has(row.kelas.toLowerCase()) ? `Kelas "${row.kelas}" tidak ditemukan` : undefined) ||
        cekEmail(row.email) ||
        (terdaftar.has(row.username) ? "Username sudah terdaftar" : undefined) ||
        (seen.has(row.username) ? "Username dobel di file ini" : undefined);

      if (!row.error) {
        const id = kelasMap.get(row.kelas.toLowerCase()) as string;
        if ((sisa.get(id) ?? 0) <= 0) {
          row.error = `Kelas "${row.kelas}" sudah penuh`;
        } else {
          sisa.set(id, (sisa.get(id) as number) - 1);
          seen.add(row.username);
          kelasId[row.baris] = id;
        }
      }
      return row;
    });
    return { rows, ctx: kelasId };
  },

  save: (rows, kelasId) => simpanAkun(rows, "siswa", (r) => ({ kelas: kelasId[r.baris] })),

  async buildTemplate(wb) {
    const kelasList: any[] = await Kelas.find().sort({ namaKelas: 1 }).select("namaKelas");
    const contoh = kelasList[0]?.namaKelas || "XII IPA 1";

    const ws = wb.addWorksheet("Data Siswa");
    ws.columns = [
      { header: "Nama", key: "nama", width: 28 },
      { header: "Username", key: "username", width: 18 },
      { header: "Password", key: "password", width: 18 },
      { header: "Kelas", key: "kelas", width: 18 },
      { header: "Email", key: "email", width: 28 },
    ];
    ws.getRow(1).font = { bold: true };
    ws.addRow({ nama: "Contoh Siswa Satu", username: "siswa001", password: "rahasia123", kelas: contoh, email: "" });
    ws.addRow({ nama: "Contoh Siswa Dua", username: "siswa002", password: "rahasia456", kelas: contoh, email: "siswa002@email.com" });
    ws.getColumn("username").numFmt = "@";
    ws.getColumn("password").numFmt = "@";

    const wk = wb.addWorksheet("Daftar Kelas");
    wk.columns = [{ header: "Nama Kelas (salin persis ke kolom Kelas)", key: "k", width: 42 }];
    wk.getRow(1).font = { bold: true };
    kelasList.forEach((k) => wk.addRow({ k: k.namaKelas }));
  },
};
