import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import User from "@/models/User";
import Kelas from "@/models/Kelas";
import { hitungNilaiSiswa } from "@/lib/siswaNilai";
import { KKM } from "@/lib/siswa";
import { parsePeriode } from "@/lib/semester";

/**
 * GET /api/petugas/nilai/export?kelas=<id>&mapel=<nama>&periode=2026-1
 * Unduh hasil "Generate Nilai" Kurikulum sebagai Excel (.xlsx).
 * Angkanya dihitung ulang dengan rumus yang sama seperti halaman Generate Nilai.
 */
async function handleGET(req: Request) {
  const session = await requirePetugas(["Kurikulum", "Kepala Sekolah"]);
  if (!session) return unauthorized();

  const sp = new URL(req.url).searchParams;
  const kelasId = sp.get("kelas") || "";
  const mapel = sp.get("mapel") || "";
  const periode = parsePeriode(sp.get("periode")); // null = semua semester
  if (!validId(kelasId) || !mapel) {
    return NextResponse.json({ message: "Pilih mapel dan kelas terlebih dahulu" }, { status: 400 });
  }

  await connectDB();
  const kelas: any = await Kelas.findById(kelasId).select("namaKelas");
  if (!kelas) return notFound("Kelas tidak ditemukan");

  const siswa: any[] = await User.find({ role: "siswa", kelas: kelasId })
    .select("name username")
    .sort({ name: 1 });

  const hasil: Awaited<ReturnType<typeof hitungNilaiSiswa>>[] = [];
  const CHUNK = 10;
  for (let i = 0; i < siswa.length; i += CHUNK) {
    const bagian = siswa.slice(i, i + CHUNK);
    hasil.push(
      ...(await Promise.all(
        bagian.map((s) => hitungNilaiSiswa(s._id.toString(), kelasId, { periode: periode?.kode }))
      ))
    );
  }

  const wb = new ExcelJS.Workbook();
  wb.creator = "LMS Sekolah";
  const ws = wb.addWorksheet(mapel.replace(/[\\/?*[\]:]/g, " ").slice(0, 31) || "Nilai");

  ws.addRow(["REKAP NILAI AKHIR"]).font = { bold: true, size: 14 };
  ws.addRow(["Kelas", kelas.namaKelas]);
  ws.addRow(["Mata Pelajaran", mapel]);
  ws.addRow(["Semester", periode ? periode.label : "Semua semester"]);
  ws.addRow(["KKM", KKM]);
  ws.addRow(["Bobot", "Tugas & Kuis 50% : Ujian 50%"]);
  ws.addRow(["Diunduh", new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })]);
  ws.addRow([]);

  const head = ws.addRow(["No", "Nama Siswa", "NIS", "Nilai Tugas & Kuis", "Nilai Ujian", "Nilai Akhir", "Status"]);
  head.font = { bold: true, color: { argb: "FFFFFFFF" } };
  head.eachCell((c) => {
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1F2937" } };
    c.alignment = { horizontal: "center", vertical: "middle" };
  });

  const v = (n: number | null | undefined) => (typeof n === "number" ? n : "-");
  const akhir: number[] = [];
  let lulus = 0;
  siswa.forEach((s, i) => {
    const r = hasil[i].rekap.find((x) => x.mapel === mapel);
    const row = ws.addRow([i + 1, s.name, s.username, v(r?.nilaiTugas), v(r?.nilaiUjian), v(r?.nilaiAkhir), r?.status ?? "-"]);
    row.eachCell((c, col) => {
      if (col >= 4) c.alignment = { horizontal: "center" };
    });
    if (r?.status === "Belum Lulus") row.getCell(7).font = { color: { argb: "FFB91C1C" }, bold: true };
    if (r?.status === "Lulus") lulus++;
    if (typeof r?.nilaiAkhir === "number") akhir.push(r.nilaiAkhir);
  });

  ws.addRow([]);
  ws.addRow(["", "Jumlah siswa", siswa.length]);
  ws.addRow(["", "Lulus", lulus]);
  ws.addRow([
    "",
    "Rata-rata nilai akhir",
    akhir.length ? Math.round((akhir.reduce((a, b) => a + b, 0) / akhir.length) * 10) / 10 : "-",
  ]);

  ws.columns = [{ width: 6 }, { width: 32 }, { width: 16 }, { width: 20 }, { width: 14 }, { width: 14 }, { width: 16 }];
  ws.views = [{ state: "frozen", ySplit: 9 }];

  const buf = await wb.xlsx.writeBuffer();
  const aman = (t: string) => t.replace(/[^\w\-]+/g, "_");
  const fileName = `Nilai_${aman(kelas.namaKelas)}_${aman(mapel)}${periode ? "_" + periode.kode : ""}.xlsx`;

  return new NextResponse(buf as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${fileName}"`,
    },
  });
}

export const GET = auditable(handleGET);
