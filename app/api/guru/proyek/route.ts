import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Proyek from "@/models/Proyek";

async function handleGET() {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const proyekList = await Proyek.find({ guru: session.user.id })
    .populate("kelas", "namaKelas")
    .sort({ createdAt: -1 });

  return NextResponse.json(proyekList);
}

async function handlePOST(req: NextRequest) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { judul, kelas, deskripsi, bidangProyek, deadline, fileFormat, fileLampiran } = body;

  if (!judul || !kelas) {
    return NextResponse.json(
      { message: "Judul proyek dan kelas wajib diisi" },
      { status: 400 }
    );
  }

  await connectDB();
  const proyek = await Proyek.create({
    judul,
    kelas,
    deskripsi,
    bidangProyek,
    deadline,
    fileFormat,
    fileLampiran: typeof fileLampiran === "string" ? fileLampiran : "",
    guru: session.user.id,
    status: "Berjalan",
  });

  return NextResponse.json(proyek, { status: 201 });
}

export const GET = auditable(handleGET);
export const POST = auditable(handlePOST);
