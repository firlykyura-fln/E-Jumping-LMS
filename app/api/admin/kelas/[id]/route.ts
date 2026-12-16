import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/requireAdmin";
import Kelas from "@/models/Kelas";
import User from "@/models/User";
import Jadwal from "@/models/Jadwal";
import { idValid, validasiKelas } from "@/lib/akademik";

async function handleGET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const kelas = await Kelas.findById(params.id)
    .populate("waliKelas", "name")
    .populate("guruPengajar", "name");
  if (!kelas) return NextResponse.json({ message: "Kelas tidak ditemukan" }, { status: 404 });

  const siswaList = await User.find({ role: "siswa", kelas: kelas._id }).select(
    "name username"
  );

  return NextResponse.json({ kelas, siswaList });
}

async function handlePUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  if (!idValid(params.id)) return NextResponse.json({ message: "Kelas tidak ditemukan" }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  await connectDB();

  const hasil = await validasiKelas(body, params.id);
  if ("error" in hasil) return NextResponse.json({ message: hasil.error }, { status: 400 });

  const updated = await Kelas.findByIdAndUpdate(params.id, hasil.data, { new: true });
  if (!updated) return NextResponse.json({ message: "Kelas tidak ditemukan" }, { status: 404 });
  return NextResponse.json(updated);
}

async function handleDELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  if (!idValid(params.id)) return NextResponse.json({ message: "Kelas tidak ditemukan" }, { status: 404 });
  await connectDB();
  await Kelas.findByIdAndDelete(params.id);
  // Bersihkan jadwal kelas dan lepaskan siswanya dari kelas ini
  await Promise.all([
    Jadwal.deleteMany({ kelas: params.id }),
    User.updateMany({ role: "siswa", kelas: params.id }, { kelas: null }),
  ]);

  return NextResponse.json({ message: "Kelas berhasil dihapus" });
}

export const GET = auditable(handleGET);
export const PUT = auditable(handlePUT);
export const DELETE = auditable(handleDELETE);
