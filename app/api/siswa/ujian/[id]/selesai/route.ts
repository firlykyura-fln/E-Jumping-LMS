import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireSiswaSession } from "@/lib/requireSiswa";
import { findHasil, finalizeHasil } from "@/lib/siswa";
import Ujian from "@/models/Ujian";

/** Siswa menekan "Selesai Ujian" (atau timer habis di sisi klien). */
async function handlePOST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireSiswaSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const ujian: any = await Ujian.findById(params.id);
  const hasil: any = await findHasil(params.id, session.user.id);
  if (!ujian || !hasil) {
    return NextResponse.json({ message: "Ujian belum dimulai" }, { status: 404 });
  }

  await finalizeHasil(hasil, ujian);
  // Skor tidak dikirim ke siswa; siswa hanya melihat status penilaian.
  return NextResponse.json({ ok: true });
}

export const POST = auditable(handlePOST);
