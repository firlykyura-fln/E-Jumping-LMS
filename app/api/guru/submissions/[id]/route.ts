import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Submission from "@/models/Submission";
import Assignment from "@/models/Assignment";

async function handleGET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const submission = await Submission.findById(params.id)
    .populate("siswa", "name")
    .populate({
      path: "assignment",
      populate: { path: "kelas", select: "namaKelas" },
    });

  if (!submission) return NextResponse.json({ message: "Data tidak ditemukan" }, { status: 404 });

  const tugas = submission.assignment as any;
  if (!tugas || tugas.guru.toString() !== session.user.id) {
    return NextResponse.json({ message: "Tidak diizinkan" }, { status: 403 });
  }

  return NextResponse.json(submission);
}

async function handlePUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { nilai, catatan } = body;

  await connectDB();
  const submission = await Submission.findById(params.id);
  if (!submission) return NextResponse.json({ message: "Data tidak ditemukan" }, { status: 404 });

  const tugas = await Assignment.findOne({
    _id: submission.assignment,
    guru: session.user.id,
  });
  if (!tugas) return NextResponse.json({ message: "Tidak diizinkan" }, { status: 403 });

  submission.nilai = nilai;
  submission.catatan = catatan;
  await submission.save();

  return NextResponse.json(submission);
}

export const GET = auditable(handleGET);
export const PUT = auditable(handlePUT);
