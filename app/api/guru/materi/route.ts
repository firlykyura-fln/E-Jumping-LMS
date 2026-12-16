import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Material from "@/models/Material";

async function handleGET() {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const materiList = await Material.find({ guru: session.user.id })
    .populate("kelas", "namaKelas")
    .sort({ createdAt: -1 });

  return NextResponse.json(materiList);
}

async function handlePOST(req: NextRequest) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { judul, kelas, fileUrl, konten } = body;

  if (!judul || !kelas) {
    return NextResponse.json(
      { message: "Judul materi dan kelas wajib diisi" },
      { status: 400 }
    );
  }

  await connectDB();
  const materi = await Material.create({
    judul,
    kelas,
    fileUrl,
    konten,
    guru: session.user.id,
  });

  return NextResponse.json(materi, { status: 201 });
}

export const GET = auditable(handleGET);
export const POST = auditable(handlePOST);
