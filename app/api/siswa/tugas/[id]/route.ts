import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireSiswaSession } from "@/lib/requireSiswa";
import { getSiswa, kelasIdOf, mapelOf, fileMeta } from "@/lib/siswa";
import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";

async function handleGET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireSiswaSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const siswa = await getSiswa(session.user.id);
  const kelasId = kelasIdOf(siswa);

  const tugas: any = await Assignment.findById(params.id)
    .populate("subject", "nama")
    .populate("guru", "name mataPelajaran");
  if (!tugas || !kelasId || tugas.kelas.toString() !== kelasId) {
    return NextResponse.json({ message: "Tugas tidak ditemukan" }, { status: 404 });
  }

  const sub: any = await Submission.findOne({
    assignment: params.id,
    siswa: session.user.id,
  });

  let submission = null;
  if (sub) {
    const meta = await fileMeta(sub.fileUrl);
    submission = {
      fileUrl: sub.fileUrl,
      fileName: sub.fileName || (sub.fileUrl || "").split("/").pop() || "",
      sizeLabel: sub.fileSize ? `${(sub.fileSize / (1024 * 1024)).toFixed(1)} MB` : meta.sizeLabel,
      submittedAt: sub.submittedAt || sub.createdAt,
      jawaban: sub.jawaban || "",
      catatan: sub.catatan || "",
    };
  }

  const status = !sub
    ? "Belum Dikumpulkan"
    : typeof sub.nilai === "number"
    ? "Sudah Dinilai"
    : "Sudah Dikumpulkan";

  return NextResponse.json({
    tugas: {
      _id: tugas._id.toString(),
      judul: tugas.judul,
      deskripsi: tugas.deskripsi || "",
      fileUrl: tugas.fileUrl || "",
      mapel: mapelOf(tugas),
      deadline: tugas.deadline || null,
      guruNama: tugas.guru?.name || "Guru",
      guruMapel: tugas.guru?.mataPelajaran || "",
    },
    submission,
    status,
    terlewat: !sub && !!tugas.deadline && new Date(tugas.deadline) < new Date(),
  });
}

export const GET = auditable(handleGET);
