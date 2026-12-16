import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import ExcelJS from "exceljs";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Kelas from "@/models/Kelas";
import User from "@/models/User";
import Subject from "@/models/Subject";
import { filterKelasGuru } from "@/lib/guruKelas";
import { hitungNilaiSiswa } from "@/lib/siswaNilai";
import { KKM } from "@/lib/siswa";
import { parsePeriode } from "@/lib/semester";

/**
 * GET /api/guru/nilai/export?kelas=<id>&mapel=<id>&periode=2026-1
 * Unduh rekap nilai satu kelas dalam format Excel (.xlsx).
 * - kelas wajib dan harus kelas yang diakses guru.
 * - mapel opsional: bila kosong, satu sheet per mapel yang diampu guru.
 * Nilai dihitung sama seperti halaman rekap.
 */
async function handleGET(req: NextRequest) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const sp = new URL(req.url).searchParams;
  const kelasId = sp.get("kelas") || "";
  const mapelId = sp.get("mapel") || "";
  const periode = parsePeriode(sp.get("periode")); // null = semua semester
  if (!isValidObjectId(kelasId)) {
    return NextResponse.json({ message: "Pilih kelas terlebih dahulu" }, { status: 400 });
  }

  await connectDB();

  const kelas: any = await Kelas.findOne({
    $and: [filterKelasGuru(session.user.id), { _id: kelasId }],
  }).select("namaKelas tahunAjaran");
  if (!kelas) return NextResponse.json({ message: "Kelas tidak ditemukan" }, { status: 404 });

  // Mapel yang boleh diekspor = mapel yang diampu guru ini.
  const guru: any = await User.findById(session.user.id).populate("mapel", "nama");
  const diampu = new Set<string>(
    [...(guru?.mapel ?? []).map((m: any) => m.nama), guru?.mataPelajaran].filter(Boolean)
  );

  let mapelDipilih: string | null = null;
  if (mapelId) {
    if (!isValidObjectId(mapelId)) {
      return NextResponse.json({ message: "Mata pelajaran tidak valid" }, { status: 400 });
    }
    const subj: any = await Subject.findById(mapelId).select("nama");
    if (!subj || !diampu.has(subj.nama)) {
      return NextResponse.json({ message: "Mata pelajaran tidak sesuai dengan yang Anda ampu" }, { status: 400 });
    }
    mapelDipilih = subj.nama;
  }

  const siswa: any[] = await User.find({ role: "siswa", kelas: kelasId })
    .select("name username")
    .sort({ name: 1 });

  const hasil: Awaited<ReturnType<typeof hitungNilaiSiswa>>[] = [];
  const CHUNK = 10;
  for (let i = 0; i < siswa.length; i += CHUNK) {
    const bagian = siswa.slice(i, i + CHUNK);
    hasil.push(...(await Promise.all(bagian.map((s) => hitungNilaiSiswa(s._id.toString(), kelasId, { periode: periode?.kode })))));
  }

  // Mapel yang benar-benar punya data di kelas ini, dibatasi ke mapel guru.
  const semuaMapel = new Set<string>();
  hasil.forEach((h) => h.rekap.forEach((r) => semuaMapel.add(r.mapel)));
  const daftarMapel = Array.from(semuaMapel)
    .filter((m) => diampu.has(m) && (!mapelDipilih || m === mapelDipilih))
    .sort();

  const wb = new ExcelJS.Workbook();
  wb.creator = "LMS Sekolah";
  const nilai = (n: number | null | undefined) => (typeof n === "number" ? n : "-");

  if (daftarMapel.length === 0) {
    const ws = wb.addWorksheet("Nilai");
    ws.addRow([`Belum ada data nilai untuk kelas ${kelas.namaKelas}.`]);
    ws.getColumn(1).width = 60;
  }

  const namaSheetDipakai = new Set<string>();
  daftarMapel.forEach((mapel) => {
    let nama = mapel.replace(/[\\/?*[\]:]/g, " ").slice(0, 31) || "Nilai";
    for (let n = 2; namaSheetDipakai.has(nama); n++) nama = `${nama.slice(0, 28)} ${n}`;
    namaSheetDipakai.add(nama);

    const ws = wb.addWorksheet(nama);
    ws.addRow(["REKAP NILAI"]).font = { bold: true, size: 14 };
    ws.addRow(["Kelas", kelas.namaKelas]);
    ws.addRow(["Mata Pelajaran", mapel]);
    ws.addRow(["Semester", periode ? periode.label : "Semua semester"]);
    ws.addRow(["Guru", guru?.name || "-"]);
    ws.addRow(["KKM", KKM]);
    ws.addRow(["Diunduh", new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })]);
    ws.addRow([]);

    const head = ws.addRow(["No", "Nama Siswa", "Username", "Nilai Tugas & Kuis", "Nilai Ujian", "Nilai Akhir", "Status"]);
    head.font = { bold: true, color: { argb: "FFFFFFFF" } };
    head.eachCell((c) => {
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1F2937" } };
      c.alignment = { horizontal: "center", vertical: "middle" };
    });

    const akhirList: number[] = [];
    siswa.forEach((s, i) => {
      const r = hasil[i].rekap.find((x) => x.mapel === mapel);
      const row = ws.addRow([
        i + 1,
        s.name,
        s.username,
        nilai(r?.nilaiTugas),
        nilai(r?.nilaiUjian),
        nilai(r?.nilaiAkhir),
        r?.status ?? "-",
      ]);
      row.eachCell((c, col) => {
        if (col >= 4 && col <= 7) c.alignment = { horizontal: "center" };
      });
      if (r?.status === "Belum Lulus") row.getCell(7).font = { color: { argb: "FFB91C1C" }, bold: true };
      if (typeof r?.nilaiAkhir === "number") akhirList.push(r.nilaiAkhir);
    });

    ws.addRow([]);
    const lulus = siswa.filter((_, i) => hasil[i].rekap.find((x) => x.mapel === mapel)?.status === "Lulus").length;
    ws.addRow(["", "Jumlah siswa", siswa.length]);
    ws.addRow(["", "Lulus", lulus]);
    ws.addRow([
      "",
      "Rata-rata nilai akhir",
      akhirList.length ? Math.round((akhirList.reduce((a, b) => a + b, 0) / akhirList.length) * 10) / 10 : "-",
    ]);

    ws.columns = [{ width: 6 }, { width: 32 }, { width: 18 }, { width: 20 }, { width: 14 }, { width: 14 }, { width: 16 }];
    ws.views = [{ state: "frozen", ySplit: 9 }];
  });

  const buf = await wb.xlsx.writeBuffer();
  const aman = (t: string) => t.replace(/[^\w\-]+/g, "_");
  const fileName = `Rekap_Nilai_${aman(kelas.namaKelas)}${mapelDipilih ? "_" + aman(mapelDipilih) : ""}${periode ? "_" + periode.kode : ""}.xlsx`;

  return new NextResponse(buf as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${fileName}"`,
    },
  });
}

export const GET = auditable(handleGET);
