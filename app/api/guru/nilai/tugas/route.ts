import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";
import User from "@/models/User";
import { filterPeriode } from "@/lib/semester";

/** GET /api/guru/nilai/tugas?kelas=<id>&mapel=<id>  &periode=2026-1 (filter opsional) */
async function handleGET(req: NextRequest) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();

  const sp = new URL(req.url).searchParams;
  const kelasQ = sp.get("kelas");
  const mapelQ = sp.get("mapel");
  const filter: Record<string, any> = { guru: session.user.id };
  if (kelasQ && isValidObjectId(kelasQ)) filter.kelas = kelasQ;
  if (mapelQ && isValidObjectId(mapelQ)) filter.subject = mapelQ;
  Object.assign(filter, filterPeriode("deadline", sp.get("periode")));

  const tugasList = await Assignment.find(filter)
    .populate("kelas", "namaKelas")
    .sort({ createdAt: -1 });

  const data = await Promise.all(
    tugasList.map(async (t) => {
      const totalSiswa = await User.countDocuments({
        role: "siswa",
        kelas: t.kelas,
      });
      const submissions = await Submission.find({ assignment: t._id });
      const sudahDinilai = submissions.filter(
        (s) => s.nilai !== null && s.nilai !== undefined
      ).length;

      return {
        _id: t._id.toString(),
        judul: t.judul,
        kelas: t.kelas,
        deadline: t.deadline,
        totalSiswa,
        sudahDinilai,
        belumDinilai: totalSiswa - sudahDinilai,
        status: sudahDinilai >= totalSiswa && totalSiswa > 0 ? "Sudah Dinilai" : "Belum Dinilai",
      };
    })
  );

  return NextResponse.json(data);
}

export const GET = auditable(handleGET);
