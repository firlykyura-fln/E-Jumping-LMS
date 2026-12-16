import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Assignment from "@/models/Assignment";
import { tentukanMapelUjian } from "@/lib/ujianMapel";

async function handleGET() {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const tugasList = await Assignment.find({ guru: session.user.id })
    .populate("kelas", "namaKelas")
    .sort({ createdAt: -1 });

  return NextResponse.json(tugasList);
}

async function handlePOST(req: NextRequest) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { judul, kelas, deskripsi, deadline, subject, fileUrl } = body;

  if (!judul || !kelas) {
    return NextResponse.json(
      { message: "Judul tugas dan kelas wajib diisi" },
      { status: 400 }
    );
  }

  if (fileUrl && !(String(fileUrl).startsWith("/api/files/") || String(fileUrl).startsWith("/uploads/"))) {
    return NextResponse.json({ message: "Lampiran tidak valid" }, { status: 400 });
  }

  await connectDB();
  const mapel = await tentukanMapelUjian(session.user.id, subject, true);
  if (mapel.error) return NextResponse.json({ message: mapel.error }, { status: 400 });

  const tugas = await Assignment.create({
    judul,
    kelas,
    deskripsi,
    deadline,
    subject: mapel.id,
    fileUrl: fileUrl || "",
    guru: session.user.id,
  });

  return NextResponse.json(tugas, { status: 201 });
}

export const GET = auditable(handleGET);
export const POST = auditable(handlePOST);
