import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireSiswaSession } from "@/lib/requireSiswa";
import { getSiswa, kelasIdOf, mapelOf } from "@/lib/siswa";
import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";

async function handleGET() {
  const session = await requireSiswaSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const siswa = await getSiswa(session.user.id);
  const kelasId = kelasIdOf(siswa);
  if (!kelasId) return NextResponse.json([]);

  const tugasList: any[] = await Assignment.find({ kelas: kelasId })
    .populate("subject", "nama")
    .populate("guru", "mataPelajaran")
    .sort({ deadline: 1, createdAt: -1 });

  const submissions: any[] = await Submission.find({
    siswa: session.user.id,
    assignment: { $in: tugasList.map((t) => t._id) },
  });
  const submMap = new Map<string, any>();
  submissions.forEach((s) => submMap.set(s.assignment.toString(), s));

  const now = new Date();
  const data = tugasList.map((t) => {
    const s = submMap.get(t._id.toString());
    let status: "Belum Dikumpulkan" | "Sudah Dikumpulkan" | "Sudah Dinilai" = "Belum Dikumpulkan";
    if (s) status = typeof s.nilai === "number" ? "Sudah Dinilai" : "Sudah Dikumpulkan";
    return {
      _id: t._id.toString(),
      judul: t.judul,
      mapel: mapelOf(t),
      deadline: t.deadline || null,
      status,
      terlewat: !s && !!t.deadline && new Date(t.deadline) < now,
    };
  });

  return NextResponse.json(data);
}

export const GET = auditable(handleGET);
