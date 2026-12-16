import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/requireAdmin";
import AuditLog from "@/models/AuditLog";
import { buatFilter, ambilStat } from "@/lib/riwayat";

async function handleGET(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();

  const sp = req.nextUrl.searchParams;
  const limit = Math.min(Math.max(parseInt(sp.get("limit") || "20", 10) || 20, 1), 100);
  const page = Math.max(parseInt(sp.get("page") || "1", 10) || 1, 1);
  const filter = buatFilter(sp);

  const [items, total, stat]: any[] = await Promise.all([
    AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    AuditLog.countDocuments(filter),
    ambilStat(),
  ]);

  return NextResponse.json({
    items: items.map((x: any) => ({
      _id: x._id.toString(),
      createdAt: x.createdAt,
      aktorNama: x.aktorNama,
      aktorUsername: x.aktorUsername,
      aktorRole: x.aktorRole,
      aktorJabatan: x.aktorJabatan,
      aksi: x.aksi,
      kategori: x.kategori,
      target: x.target,
      detail: x.detail,
      level: x.level,
      status: x.status,
      metode: x.metode,
      path: x.path,
      ip: x.ip,
      userAgent: x.userAgent,
    })),
    total,
    page,
    pages: Math.max(Math.ceil(total / limit), 1),
    stat,
  });
}

export const GET = auditable(handleGET);
