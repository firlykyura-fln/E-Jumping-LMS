import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { requireGuruSession } from "@/lib/requireGuru";

export const dynamic = "force-dynamic";

/** Unduh template Excel soal ujian (berisi contoh PG dan essay). */
export async function GET() {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Soal");
  ws.columns = [
    { header: "Tipe", key: "tipe", width: 10 },
    { header: "Pertanyaan", key: "pertanyaan", width: 55 },
    { header: "A", key: "A", width: 22 },
    { header: "B", key: "B", width: 22 },
    { header: "C", key: "C", width: 22 },
    { header: "D", key: "D", width: 22 },
    { header: "E", key: "E", width: 22 },
    { header: "Kunci", key: "kunci", width: 8 },
  ];
  ws.getRow(1).font = { bold: true };
  ws.addRow({ tipe: "PG", pertanyaan: "Hasil dari 2 + 3 adalah ...", A: "4", B: "5", C: "6", D: "7", E: "8", kunci: "B" });
  ws.addRow({ tipe: "PG", pertanyaan: "Ibu kota Indonesia adalah ...", A: "Bandung", B: "Surabaya", C: "Jakarta", D: "Medan", kunci: "C" });
  ws.addRow({ tipe: "Essay", pertanyaan: "Jelaskan pengertian fotosintesis beserta contohnya!" });

  const info = wb.addWorksheet("Petunjuk");
  [
    "Kolom Tipe: isi PG atau Essay (kalau dikosongkan, baris yang punya pilihan dianggap PG, selain itu Essay).",
    "Soal PG: isi minimal 2 pilihan (A-E) dan kolom Kunci dengan huruf jawaban benar.",
    "Soal Essay: cukup isi Pertanyaan, kolom A-E dan Kunci dikosongkan.",
    "Urutan baris bebas. Di ujian, soal PG otomatis di atas dan Essay otomatis di bawah.",
    "Hapus baris contoh sebelum mengisi soal sendiri. Maksimal 200 soal, format .xlsx.",
  ].forEach((t) => info.addRow([t]));
  info.getColumn(1).width = 110;

  const buf = await wb.xlsx.writeBuffer();
  return new NextResponse(buf as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="template-soal-ujian.xlsx"',
    },
  });
}
