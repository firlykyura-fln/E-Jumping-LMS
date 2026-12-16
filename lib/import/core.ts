import ExcelJS from "exceljs";

export const MAX_ROWS = 500;

export interface ImportRow {
  baris: number; // nomor baris di Excel (header = baris 1)
  error?: string;
  [key: string]: any;
}

export interface Gagal {
  baris: number;
  label: string;
  alasan: string;
}

export interface ImportEntity {
  /** nama field pada baris, mis. ["name","username","password","kelas","email"] */
  fields: string[];
  /** header Excel (huruf kecil) -> nama field */
  aliases: Record<string, string>;
  /** field yang kolomnya wajib ada di file */
  required: string[];
  requiredMessage: string;
  fileName: string;
  validate(rows: ImportRow[]): Promise<{ rows: ImportRow[]; ctx: any }>;
  save(validRows: ImportRow[], ctx: any): Promise<{ berhasil: number; gagal: Gagal[] }>;
  buildTemplate(wb: ExcelJS.Workbook): Promise<void>;
}

export function cellText(v: ExcelJS.CellValue): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") {
    const o: any = v;
    if (o instanceof Date) return o.toISOString();
    if (Array.isArray(o.richText)) return o.richText.map((r: any) => r.text).join("").trim();
    if (o.result !== undefined) return String(o.result).trim(); // formula
    if (o.text !== undefined) return String(o.text).trim(); // hyperlink
    return "";
  }
  return String(v).trim(); // angka (mis. NIS) dijadikan teks
}

/** Baca sheet pertama dari file .xlsx menjadi daftar baris. */
export async function parseExcel(buffer: Buffer, entity: ImportEntity): Promise<ImportRow[]> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer as any);
  const ws = wb.worksheets[0];
  if (!ws) throw new Error("File Excel kosong");

  const colMap: Record<number, string> = {};
  ws.getRow(1).eachCell((cell, col) => {
    const key = entity.aliases[cellText(cell.value).toLowerCase()];
    if (key) colMap[col] = key;
  });

  const found = Object.values(colMap);
  if (entity.required.some((k) => !found.includes(k))) {
    throw new Error(entity.requiredMessage);
  }

  const rows: ImportRow[] = [];
  ws.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const r: ImportRow = { baris: rowNumber };
    entity.fields.forEach((f) => (r[f] = ""));
    Object.entries(colMap).forEach(([col, key]) => {
      r[key] = cellText(row.getCell(Number(col)).value);
    });
    if (entity.fields.every((f) => !r[f])) return; // baris kosong
    rows.push(r);
  });

  if (rows.length === 0) throw new Error("Tidak ada data di file");
  if (rows.length > MAX_ROWS) {
    throw new Error(`Maksimal ${MAX_ROWS} baris per import (file berisi ${rows.length}). Pecah menjadi beberapa file.`);
  }
  return rows;
}
