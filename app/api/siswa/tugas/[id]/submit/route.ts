import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireSiswaSession } from "@/lib/requireSiswa";
import { getSiswa, kelasIdOf, fileMeta } from "@/lib/siswa";
import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";

const ALLOWED_EXT = ["pdf", "doc", "docx"];

/** Kumpulkan tugas. File diunggah lebih dulu lewat /api/upload, lalu URL-nya dikirim ke sini. */
async function handlePOST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireSiswaSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { fileUrl, fileName, catatan } = await req.json();

  if (typeof fileUrl !== "string" || !(fileUrl.startsWith("/api/files/") || fileUrl.startsWith("/uploads/"))) {
    return NextResponse.json({ message: "Berkas jawaban wajib diunggah" }, { status: 400 });
  }
  const ext = fileUrl.split(".").pop()?.toLowerCase() || "";
  if (!ALLOWED_EXT.includes(ext)) {
    return NextResponse.json({ message: "Format file harus PDF, DOC, atau DOCX" }, { status: 400 });
  }

  await connectDB();
  const siswa = await getSiswa(session.user.id);
  const kelasId = kelasIdOf(siswa);

  const tugas: any = await Assignment.findById(params.id);
  if (!tugas || !kelasId || tugas.kelas.toString() !== kelasId) {
    return NextResponse.json({ message: "Tugas tidak ditemukan" }, { status: 404 });
  }

  if (tugas.deadline && new Date(tugas.deadline) < new Date()) {
    return NextResponse.json({ message: "Deadline tugas sudah lewat" }, { status: 403 });
  }

  const existing = await Submission.findOne({ assignment: params.id, siswa: session.user.id });
  if (existing) {
    return NextResponse.json({ message: "Tugas ini sudah dikumpulkan" }, { status: 409 });
  }

  const meta = await fileMeta(fileUrl);
  const submission = await Submission.create({
    assignment: params.id,
    siswa: session.user.id,
    fileUrl,
    fileName: typeof fileName === "string" ? fileName.slice(0, 200) : fileUrl.split("/").pop(),
    fileSize: meta.size,
    jawaban: typeof catatan === "string" ? catatan.slice(0, 2000) : "",
    submittedAt: new Date(),
  });

  return NextResponse.json({ ok: true, id: submission._id.toString() }, { status: 201 });
}

export const POST = auditable(handlePOST);
