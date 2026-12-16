import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Ujian from "@/models/Ujian";
import Soal from "@/models/Soal";
import { cellText } from "@/lib/import/core";
import { bersihkanSoal, rapikanUrutan, sudahDikerjakan, LABEL_PILIHAN } from "@/lib/ujian";

const MAX_BYTES = 2 * 1024 * 1024;
const MAX_SOAL = 200;

const ALIAS: Record<string, string> = {
  tipe: "tipe",
  jenis: "tipe",
  "tipe soal": "tipe",
  pertanyaan: "pertanyaan",
  soal: "pertanyaan",
  a: "A",
  b: "B",
  c: "C",
  d: "D",
  e: "E",
  kunci: "kunci",
  "kunci jawaban": "kunci",
  jawaban: "kunci",
};

/** Impor soal dari file Excel (.xlsx). Soal ditambahkan di akhir; PG tetap di atas, essay di bawah. */
async function handlePOST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const ujian = await Ujian.findOne({ _id: params.id, guru: session.user.id });
  if (!ujian) return NextResponse.json({ message: "Ujian tidak ditemukan" }, { status: 404 });

  if (await sudahDikerjakan(params.id)) {
    return NextResponse.json(
      { message: "Ujian sudah dikerjakan siswa, soal tidak bisa ditambah lagi" },
      { status: 409 }
    );
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ message: "File belum dipilih" }, { status: 400 });
  }
  if (!file.name.toLowerCase().endsWith(".xlsx")) {
    return NextResponse.json({ message: "Format file harus .xlsx (Excel)" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ message: "Ukuran file maksimal 2 MB" }, { status: 400 });
  }

  const wb = new ExcelJS.Workbook();
  try {
    await wb.xlsx.load(Buffer.from(await file.arrayBuffer()) as any);
  } catch {
    return NextResponse.json({ message: "File tidak bisa dibaca. Pastikan file .xlsx yang valid." }, { status: 400 });
  }
  const ws = wb.worksheets[0];
  if (!ws) return NextResponse.json({ message: "File Excel kosong" }, { status: 400 });

  const colMap: Record<number, string> = {};
  ws.getRow(1).eachCell((cell, col) => {
    const key = ALIAS[cellText(cell.value).toLowerCase()];
    if (key) colMap[col] = key;
  });
  if (!Object.values(colMap).includes("pertanyaan")) {
    return NextResponse.json(
      { message: "Kolom \"Pertanyaan\" tidak ditemukan di baris pertama. Gunakan template yang disediakan." },
      { status: 400 }
    );
  }

  const bersih: any[] = [];
  const gagal: { baris: number; alasan: string }[] = [];

  ws.eachRow((row, nomor) => {
    if (nomor === 1) return;
    const r: Record<string, string> = {};
    Object.entries(colMap).forEach(([col, key]) => (r[key] = cellText(row.getCell(Number(col)).value)));
    if (Object.values(r).every((v) => !v)) return; // baris kosong

    const pilihan = LABEL_PILIHAN.map((label) => ({ label, teks: r[label] || "" }));
    const adaPilihan = pilihan.some((p) => p.teks);
    const t = (r.tipe || "").toLowerCase();
    const tipe =
      t.startsWith("es") || t.startsWith("ur") ? "essay" : t.startsWith("pg") || t.startsWith("pil") ? "pg" : adaPilihan ? "pg" : "essay";

    const cek = bersihkanSoal({ tipe, pertanyaan: r.pertanyaan, pilihan, jawabanBenar: r.kunci });
    if ("error" in cek) gagal.push({ baris: nomor, alasan: cek.error });
    else bersih.push(cek.data);
  });

  if (bersih.length === 0 && gagal.length === 0) {
    return NextResponse.json({ message: "Tidak ada data soal di file" }, { status: 400 });
  }

  const jumlah = await Soal.countDocuments({ ujian: params.id });
  if (jumlah + bersih.length > MAX_SOAL) {
    return NextResponse.json({ message: `Maksimal ${MAX_SOAL} soal per ujian` }, { status: 400 });
  }

  if (bersih.length > 0) {
    await Soal.insertMany(bersih.map((d, i) => ({ ujian: params.id, ...d, urutan: jumlah + i })));
    await rapikanUrutan(params.id);
  }

  return NextResponse.json({ berhasil: bersih.length, gagal });
}

export const POST = auditable(handlePOST);
