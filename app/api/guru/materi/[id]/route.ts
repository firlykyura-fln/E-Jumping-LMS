import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Material from "@/models/Material";
import User from "@/models/User";

async function handleGET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const materi = await Material.findOne({
    _id: params.id,
    guru: session.user.id,
  }).populate("kelas", "namaKelas");
  if (!materi) return NextResponse.json({ message: "Materi tidak ditemukan" }, { status: 404 });

  const siswaList = await User.find({ role: "siswa", kelas: materi.kelas }).select(
    "name createdAt"
  );

  return NextResponse.json({ materi, siswaList });
}

async function handlePUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { judul, kelas, fileUrl, konten } = body;

  await connectDB();
  const updated = await Material.findOneAndUpdate(
    { _id: params.id, guru: session.user.id },
    { judul, kelas, fileUrl, konten },
    { new: true }
  );

  if (!updated) return NextResponse.json({ message: "Materi tidak ditemukan" }, { status: 404 });

  return NextResponse.json(updated);
}

async function handleDELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  await Material.findOneAndDelete({ _id: params.id, guru: session.user.id });

  return NextResponse.json({ message: "Materi berhasil dihapus" });
}

export const GET = auditable(handleGET);
export const PUT = auditable(handlePUT);
export const DELETE = auditable(handleDELETE);
