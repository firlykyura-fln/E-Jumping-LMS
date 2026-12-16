import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import "@/models/Kelas";
import User from "@/models/User";
import { daftarProyek, ringkasProyekPerKelas } from "@/lib/petugasData";

async function handleGET() {
  const session = await requirePetugas(["Kepala Sekolah"]);
  if (!session) return unauthorized();
  await connectDB();
  void User;

  const proyek = await daftarProyek();
  const selesai = proyek.filter((p) => p.status === "Selesai").length;

  return NextResponse.json({
    total: proyek.length,
    aktif: proyek.length - selesai,
    selesai,
    perKelas: ringkasProyekPerKelas(proyek),
  });
}

export const GET = auditable(handleGET);
