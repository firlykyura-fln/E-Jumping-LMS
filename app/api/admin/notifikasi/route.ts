import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/requireAdmin";
import AuditLog from "@/models/AuditLog";

/**
 * Notifikasi admin = kejadian yang perlu diperhatikan dalam 7 hari terakhir:
 * peringatan/bahaya (login gagal, akses ditolak) dan perubahan akun admin.
 */
async function handleGET() {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();

  const sejak = new Date(Date.now() - 7 * 24 * 3600 * 1000);
  const items: any[] = await AuditLog.find({
    createdAt: { $gte: sejak },
    $or: [
      { level: { $in: ["warning", "danger"] } },
      { kategori: "akun", entitas: "admin", status: "berhasil" },
    ],
  })
    .sort({ createdAt: -1 })
    .limit(12)
    .lean();

  return NextResponse.json(
    items.map((x) => ({
      _id: x._id.toString(),
      createdAt: x.createdAt,
      level: x.level,
      teks: `${x.aktorNama}${x.aktorRole && x.aktorRole !== "-" ? ` (${x.aktorRole})` : ""}: ${x.aksi}`,
    }))
  );
}

export const GET = auditable(handleGET);
