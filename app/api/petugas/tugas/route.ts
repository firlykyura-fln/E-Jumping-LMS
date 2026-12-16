import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import Assignment from "@/models/Assignment";
import "@/models/Kelas";
import "@/models/Subject";
import User from "@/models/User";
import { mapelOf } from "@/lib/siswa";

async function handleGET() {
  const session = await requirePetugas(["Kurikulum"]);
  if (!session) return unauthorized();
  await connectDB();
  void User;

  const list: any[] = await Assignment.find()
    .populate("kelas", "namaKelas")
    .populate("guru", "name mataPelajaran")
    .populate("subject", "nama")
    .sort({ createdAt: -1 });

  return NextResponse.json(
    list.map((t) => ({
      _id: t._id.toString(),
      judul: t.judul,
      mapel: mapelOf(t),
      kelasId: (t.kelas?._id ?? "").toString(),
      kelas: t.kelas?.namaKelas || "-",
      guru: t.guru?.name || "-",
      deadline: t.deadline ? new Date(t.deadline).toISOString() : null,
    }))
  );
}

export const GET = auditable(handleGET);
