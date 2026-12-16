import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";
import User from "@/models/User";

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

  const siswaList = await User.find({ role: "siswa", kelas: tugas.kelas }).select(
    "name"
  );

  const submissions = await Submission.find({ assignment: params.id }).populate(
    "siswa",
    "name"
  );

  const submissionMap = new Map(
    submissions.map((s) => [(s.siswa as any)._id.toString(), s])
  );

  const gabungan = siswaList.map((s) => {
    const sub = submissionMap.get(s._id.toString());
    return {
      siswaId: s._id.toString(),
      nama: s.name,
      submissionId: sub ? sub._id.toString() : null,
      submittedAt: sub ? sub.submittedAt : null,
      fileUrl: sub ? sub.fileUrl : null,
      nilai: sub ? sub.nilai : null,
      status: sub ? "Terkumpul" : "Belum",
    };
  });

  return NextResponse.json({ tugas, siswaList: gabungan });
}

export const GET = auditable(handleGET);
