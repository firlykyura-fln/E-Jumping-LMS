import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { connectDB } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/requireAdmin";
import { ImportEntity, MAX_ROWS, parseExcel } from "@/lib/import/core";

const MAX_BYTES = 2 * 1024 * 1024;
const unauthorized = () => NextResponse.json({ message: "Unauthorized" }, { status: 401 });

/** Baca file Excel dan kembalikan pratinjau + hasil validasi (belum menyimpan apa pun). */
export function previewHandler(entity: ImportEntity) {
  return async function POST(req: NextRequest) {
    if (!(await requireAdminSession())) return unauthorized();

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

    try {
      const rows = await parseExcel(Buffer.from(await file.arrayBuffer()), entity);
      await connectDB();
      const { rows: validated } = await entity.validate(rows);
      const valid = validated.filter((r) => !r.error).length;
      return NextResponse.json({ rows: validated, total: validated.length, valid, invalid: validated.length - valid });
    } catch (e: any) {
      return NextResponse.json(
        { message: e?.message || "File tidak bisa dibaca. Pastikan file .xlsx yang valid." },
        { status: 400 }
      );
    }
  };
}

/** Simpan baris yang valid. Baris dicek ulang di server, jadi data dari klien tidak dipercaya begitu saja. */
export function importHandler(entity: ImportEntity) {
  return async function POST(req: NextRequest) {
    if (!(await requireAdminSession())) return unauthorized();

    const body = await req.json();
    const input: any[] = Array.isArray(body?.rows) ? body.rows : [];
    if (input.length === 0 || input.length > MAX_ROWS) {
      return NextResponse.json({ message: `Jumlah baris harus 1 - ${MAX_ROWS}` }, { status: 400 });
    }

    // ambil hanya field yang dikenal, semuanya dijadikan teks
    const rows = input.map((r, i) => {
      const clean: any = { baris: Number(r?.baris) || i + 2 };
      entity.fields.forEach((f) => (clean[f] = String(r?.[f] ?? "")));
      return clean;
    });

    await connectDB();
    const { rows: validated, ctx } = await entity.validate(rows);

    const gagal = validated
      .filter((r) => r.error)
      .map((r) => ({ baris: r.baris, label: r.label || r[entity.fields[0]] || "", alasan: r.error as string }));

    const saved = await entity.save(validated.filter((r) => !r.error), ctx);
    const semua = [...gagal, ...saved.gagal].sort((a, b) => a.baris - b.baris);
    return NextResponse.json({ berhasil: saved.berhasil, gagal: semua });
  };
}

/** Unduh template Excel berisi contoh pengisian. */
export function templateHandler(entity: ImportEntity) {
  return async function GET() {
    if (!(await requireAdminSession())) return unauthorized();
    await connectDB();
    const wb = new ExcelJS.Workbook();
    await entity.buildTemplate(wb);
    const buf = await wb.xlsx.writeBuffer();
    return new NextResponse(buf as ArrayBuffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${entity.fileName}"`,
      },
    });
  };
}
