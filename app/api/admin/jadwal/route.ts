import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/requireAdmin";
import Jadwal from "@/models/Jadwal";
import Kelas from "@/models/Kelas";
import { ambilJadwal, validasiJadwal } from "@/lib/jadwal";
import { idValid } from "@/lib/akademik";

async function handleGET(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const kelas = searchParams.get("kelas");
  const guru = searchParams.get("guru");
  const filter: Record<string, unknown> = {};
  if (kelas) {
    if (!idValid(kelas)) return NextResponse.json([]);
    filter.kelas = kelas;
  }
  if (guru) {
    if (!idValid(guru)) return NextResponse.json([]);
    filter.guru = guru;
  }

  await connectDB();
  return NextResponse.json(await ambilJadwal(filter));
}

async function handlePOST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  await connectDB();

  const hasil = await validasiJadwal(body);
  if ("error" in hasil) return NextResponse.json({ message: hasil.error }, { status: 400 });

  const jadwal = await Jadwal.create(hasil.data);
  // Guru yang dijadwalkan otomatis tercatat sebagai guru pengajar kelas tersebut
  if (hasil.tambahGuruKeKelas) {
    await Kelas.updateOne({ _id: hasil.data.kelas }, { $addToSet: { guruPengajar: hasil.data.guru } });
  }
  return NextResponse.json(jadwal, { status: 201 });
}

export const GET = auditable(handleGET);
export const POST = auditable(handlePOST);
