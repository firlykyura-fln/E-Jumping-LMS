import Kelas from "@/models/Kelas";
import User from "@/models/User";
import { ImportEntity } from "@/lib/import/core";
import { trimRow } from "@/lib/import/users";

const FIELDS = ["namaKelas", "tahunAjaran", "wali"];

export const kelasEntity: ImportEntity = {
  fields: FIELDS,
  aliases: {
    kelas: "namaKelas",
    "nama kelas": "namaKelas",
    "tahun ajaran": "tahunAjaran",
    "wali kelas": "wali",
    "username wali kelas": "wali",
    wali: "wali",
  },
  required: ["namaKelas"],
  requiredMessage:
    "Kolom wajib tidak ditemukan di baris pertama. Pastikan ada kolom: Nama Kelas (Tahun Ajaran dan Wali Kelas opsional). Gunakan template yang disediakan.",
  fileName: "template-import-kelas.xlsx",

  async validate(input) {
    const [kelasAda, guruList]: any[] = await Promise.all([
      Kelas.find().select("namaKelas waliKelas"),
      User.find({ role: "guru" }).select("username"),
    ]);
    const namaAda = new Set(kelasAda.map((k: any) => k.namaKelas.trim().toLowerCase()));
    const guruMap = new Map<string, string>();
    guruList.forEach((g: any) => guruMap.set(g.username, g._id.toString()));

    const seen = new Set<string>();
    const waliId: Record<number, string> = {};
    // Satu guru hanya boleh menjadi wali satu kelas
    const waliTerpakai = new Set<string>(
      kelasAda.filter((k: any) => k.waliKelas).map((k: any) => k.waliKelas.toString())
    );

    const rows = input.map((r) => {
      const row = trimRow(r, FIELDS);
      row.label = row.namaKelas;
      const kunci = row.namaKelas.toLowerCase();
      row.error =
        (!row.namaKelas ? "Nama kelas kosong" : undefined) ||
        (namaAda.has(kunci) ? "Kelas sudah ada" : undefined) ||
        (seen.has(kunci) ? "Nama kelas dobel di file ini" : undefined) ||
        (row.wali && !guruMap.has(row.wali) ? `Wali kelas "${row.wali}" tidak ditemukan (isi dengan username guru)` : undefined) ||
        (row.wali && waliTerpakai.has(guruMap.get(row.wali) as string)
          ? `Guru "${row.wali}" sudah menjadi wali kelas lain`
          : undefined);

      if (!row.error) {
        seen.add(kunci);
        if (row.wali) {
          const id = guruMap.get(row.wali) as string;
          waliId[row.baris] = id;
          waliTerpakai.add(id);
        }
      }
      return row;
    });
    return { rows, ctx: waliId };
  },

  async save(rows, waliId) {
    const inserted = await Kelas.insertMany(
      rows.map((r) => ({
        namaKelas: r.namaKelas,
        tahunAjaran: r.tahunAjaran || "",
        waliKelas: waliId[r.baris] || null,
      }))
    );
    return { berhasil: inserted.length, gagal: [] };
  },

  async buildTemplate(wb) {
    const guruList: any[] = await User.find({ role: "guru" }).sort({ name: 1 }).select("name username");

    const ws = wb.addWorksheet("Data Kelas");
    ws.columns = [
      { header: "Nama Kelas", key: "kelas", width: 22 },
      { header: "Tahun Ajaran", key: "tahun", width: 18 },
      { header: "Wali Kelas", key: "wali", width: 22 },
    ];
    ws.getRow(1).font = { bold: true };
    ws.addRow({ kelas: "X IPA 1", tahun: "2026/2027", wali: guruList[0]?.username || "" });
    ws.addRow({ kelas: "X IPA 2", tahun: "2026/2027", wali: "" });
    ws.getColumn("tahun").numFmt = "@";

    const wg = wb.addWorksheet("Daftar Guru");
    wg.columns = [
      { header: "Username (isi ke kolom Wali Kelas)", key: "u", width: 36 },
      { header: "Nama Guru", key: "n", width: 28 },
    ];
    wg.getRow(1).font = { bold: true };
    guruList.forEach((g) => wg.addRow({ u: g.username, n: g.name }));
  },
};
