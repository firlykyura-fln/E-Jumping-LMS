import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Proyek from "@/models/Proyek";

async function handleGET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const proyek = await Proyek.findOne({
    _id: params.id,
    guru: session.user.id,
  }).populate("kelas", "namaKelas");
  if (!proyek) return NextResponse.json({ message: "Proyek tidak ditemukan" }, { status: 404 });

  return NextResponse.json(proyek);
}

async function handlePUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { judul, kelas, deskripsi, bidangProyek, deadline, fileFormat, fileLampiran, status, tim } = body;

  await connectDB();
  const updateData: Record<string, unknown> = {
    judul,
    kelas,
    deskripsi,
    bidangProyek,
    deadline,
  };
  if (typeof fileFormat === "string") updateData.fileFormat = fileFormat;
  if (typeof fileLampiran === "string") updateData.fileLampiran = fileLampiran;
  if (status) updateData.status = status;
  if (tim) updateData.tim = tim;

  const updated = await Proyek.findOneAndUpdate(
    { _id: params.id, guru: session.user.id },
    updateData,
    { new: true }
  );

  if (!updated) return NextResponse.json({ message: "Proyek tidak ditemukan" }, { status: 404 });

  return NextResponse.json(updated);
}

async function handleDELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  await Proyek.findOneAndDelete({ _id: params.id, guru: session.user.id });

  return NextResponse.json({ message: "Proyek berhasil dihapus" });
}

export const GET = auditable(handleGET);
export const PUT = auditable(handlePUT);
export const DELETE = auditable(handleDELETE);
