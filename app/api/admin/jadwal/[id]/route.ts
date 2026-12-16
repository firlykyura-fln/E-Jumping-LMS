import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/requireAdmin";
import Jadwal from "@/models/Jadwal";
import Kelas from "@/models/Kelas";
import { validasiJadwal } from "@/lib/jadwal";
import { idValid } from "@/lib/akademik";

async function handlePUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (!idValid(params.id)) return NextResponse.json({ message: "Jadwal tidak ditemukan" }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  await connectDB();

  const ada = await Jadwal.findById(params.id);
  if (!ada) return NextResponse.json({ message: "Jadwal tidak ditemukan" }, { status: 404 });

  const hasil = await validasiJadwal(body, params.id);
  if ("error" in hasil) return NextResponse.json({ message: hasil.error }, { status: 400 });

  const updated = await Jadwal.findByIdAndUpdate(params.id, hasil.data, { new: true });
  if (hasil.tambahGuruKeKelas) {
    await Kelas.updateOne({ _id: hasil.data.kelas }, { $addToSet: { guruPengajar: hasil.data.guru } });
  }
  return NextResponse.json(updated);
}

async function handleDELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (!idValid(params.id)) return NextResponse.json({ message: "Jadwal tidak ditemukan" }, { status: 404 });

  await connectDB();
  await Jadwal.findByIdAndDelete(params.id);
  return NextResponse.json({ message: "Jadwal berhasil dihapus" });
}

export const PUT = auditable(handlePUT);
export const DELETE = auditable(handleDELETE);
