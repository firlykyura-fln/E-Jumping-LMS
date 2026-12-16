import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { connectDB } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/requireAdmin";
import AuditLog from "@/models/AuditLog";
import { buatFilter } from "@/lib/riwayat";

export const runtime = "nodejs";

const TAMPIL_STATUS: Record<string, string> = {
  berhasil: "Berhasil",
  ditolak: "Ditolak",
  gagal: "Gagal",
};
const TAMPIL_LEVEL: Record<string, string> = {
  info: "Normal",
  warning: "Peringatan",
  danger: "Bahaya",
};

async function handleGET(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();

  const filter = buatFilter(req.nextUrl.searchParams);
  const items: any[] = await AuditLog.find(filter).sort({ createdAt: -1 }).limit(5000).lean();

  const wb = new ExcelJS.Workbook();
  wb.creator = "E-Jumping Platform";
  const ws = wb.addWorksheet("Riwayat Aktivitas");

  ws.addRow([
    "Waktu", "Pengguna", "Username", "Peran", "Aktivitas", "Target", "Detail",
    "Status", "Level", "Metode", "Path", "Alamat IP", "Browser",
  ]);
  ws.getRow(1).eachCell((c) => {
    c.font = { bold: true, color: { argb: "FF000000" } };
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE2FF2E" } };
  });

  items.forEach((x) => {
    const row = ws.addRow([
      new Date(x.createdAt).toLocaleString("id-ID"),
      x.aktorNama,
      x.aktorUsername,
      x.aktorJabatan ? `${x.aktorRole} (${x.aktorJabatan})` : x.aktorRole,
      x.aksi,
      x.target,
      x.detail,
      TAMPIL_STATUS[x.status] || x.status,
      TAMPIL_LEVEL[x.level] || x.level,
      x.metode,
      x.path,
      x.ip,
      x.userAgent,
    ]);
    if (x.level === "danger") {
      row.eachCell((c) => {
        c.font = { color: { argb: "FFB91C1C" } };
      });
    }
  });

  ws.columns = [
    { width: 20 }, { width: 22 }, { width: 16 }, { width: 18 }, { width: 44 },
    { width: 26 }, { width: 34 }, { width: 11 }, { width: 12 }, { width: 9 },
    { width: 34 }, { width: 16 }, { width: 40 },
  ];
  ws.views = [{ state: "frozen", ySplit: 1 }];

  const buf = await wb.xlsx.writeBuffer();
  const nama = `Riwayat_Aktivitas_${new Date().toISOString().slice(0, 10)}.xlsx`;

  return new NextResponse(buf as ArrayBuffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${nama}"`,
    },
  });
}

export const GET = auditable(handleGET);
