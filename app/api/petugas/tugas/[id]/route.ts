import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";
import "@/models/Kelas";
import "@/models/Subject";
import User from "@/models/User";
import { mapelOf } from "@/lib/siswa";

async function handleGET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await requirePetugas(["Kurikulum"]);
  if (!session) return unauthorized();
  if (!validId(params.id)) return notFound();
  await connectDB();

  const t: any = await Assignment.findById(params.id)
    .populate("kelas", "namaKelas")
    .populate("guru", "name mataPelajaran")
    .populate("subject", "nama");
  if (!t) return notFound("Tugas tidak ditemukan");

  const kelasId = (t.kelas?._id ?? "").toString();
  const [totalSiswa, terkumpul, dinilai] = await Promise.all([
    kelasId ? User.countDocuments({ role: "siswa", kelas: kelasId }) : 0,
    Submission.countDocuments({ assignment: params.id }),
    Submission.countDocuments({ assignment: params.id, nilai: { $ne: null } }),
  ]);

  return NextResponse.json({
    _id: t._id.toString(),
    judul: t.judul,
    mapel: mapelOf(t),
    kelas: t.kelas?.namaKelas || "-",
    guru: t.guru?.name || "-",
    deskripsi: t.deskripsi || "",
    deadline: t.deadline ? new Date(t.deadline).toISOString() : null,
    totalSiswa,
    terkumpul,
    dinilai,
  });
}

export const GET = auditable(handleGET);
