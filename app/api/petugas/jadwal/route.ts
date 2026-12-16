import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, validId } from "@/lib/petugas";
import Kelas from "@/models/Kelas";
import User from "@/models/User";
import { ambilJadwal } from "@/lib/jadwal";

// Kurikulum & Kepala Sekolah: lihat jadwal per kelas atau per guru (hanya baca).
async function handleGET(req: NextRequest) {
  const session = await requirePetugas(["Kurikulum", "Kepala Sekolah"]);
  if (!session) return unauthorized();

  const { searchParams } = new URL(req.url);
  const kelas = searchParams.get("kelas");
  const guru = searchParams.get("guru");

  await connectDB();
  const [kelasList, guruList]: any[] = await Promise.all([
    Kelas.find().sort({ namaKelas: 1 }).select("namaKelas"),
    User.find({ role: "guru" }).sort({ name: 1 }).select("name"),
  ]);

  const filter: Record<string, unknown> = {};
  if (kelas) {
    if (!validId(kelas)) return NextResponse.json({ message: "Kelas tidak valid" }, { status: 400 });
    filter.kelas = kelas;
  }
  if (guru) {
    if (!validId(guru)) return NextResponse.json({ message: "Guru tidak valid" }, { status: 400 });
    filter.guru = guru;
  }

  const jadwal = kelas || guru ? await ambilJadwal(filter) : [];

  return NextResponse.json({
    jadwal,
    kelas: kelasList.map((k: any) => ({ _id: k._id.toString(), namaKelas: k.namaKelas })),
    guru: guruList.map((g: any) => ({ _id: g._id.toString(), name: g.name })),
  });
}

export const GET = auditable(handleGET);
