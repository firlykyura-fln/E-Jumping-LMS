import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";
import { tentukanMapelUjian } from "@/lib/ujianMapel";

async function handleGET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const tugas = await Assignment.findOne({
    _id: params.id,
    guru: session.user.id,
  }).populate("kelas", "namaKelas");
  if (!tugas) return NextResponse.json({ message: "Tugas tidak ditemukan" }, { status: 404 });

  return NextResponse.json(tugas);
}

async function handlePUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { judul, kelas, deskripsi, deadline, subject, fileUrl } = body;

  if (typeof fileUrl === "string" && fileUrl && !(fileUrl.startsWith("/api/files/") || fileUrl.startsWith("/uploads/"))) {
    return NextResponse.json({ message: "Lampiran tidak valid" }, { status: 400 });
  }

  await connectDB();
  const set: Record<string, any> = { judul, kelas, deskripsi, deadline };
  if (typeof fileUrl === "string") set.fileUrl = fileUrl; // "" = hapus lampiran
  // Mapel hanya diubah bila dikirim; tugas lama tanpa mapel tetap memakai mapel guru.
  if (subject) {
    const mapel = await tentukanMapelUjian(session.user.id, subject, false);
    if (mapel.error) return NextResponse.json({ message: mapel.error }, { status: 400 });
    set.subject = mapel.id;
  }

  const updated = await Assignment.findOneAndUpdate(
    { _id: params.id, guru: session.user.id },
    set,
    { new: true }
  );

  if (!updated) return NextResponse.json({ message: "Tugas tidak ditemukan" }, { status: 404 });

  return NextResponse.json(updated);
}

async function handleDELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  await Assignment.findOneAndDelete({ _id: params.id, guru: session.user.id });
  await Submission.deleteMany({ assignment: params.id });

  return NextResponse.json({ message: "Tugas berhasil dihapus" });
}

export const GET = auditable(handleGET);
export const PUT = auditable(handlePUT);
export const DELETE = auditable(handleDELETE);
