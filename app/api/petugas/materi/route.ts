import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import Material from "@/models/Material";
import "@/models/Kelas";
import "@/models/Subject";
import User from "@/models/User";
import { namaBerkas } from "@/lib/petugasData";
import { mapelOf } from "@/lib/siswa";

async function handleGET() {
  const session = await requirePetugas(["Kurikulum"]);
  if (!session) return unauthorized();
  await connectDB();
  void User;

  const list: any[] = await Material.find()
    .populate("kelas", "namaKelas")
    .populate("guru", "name mataPelajaran")
    .populate("subject", "nama")
    .sort({ createdAt: -1 });

  return NextResponse.json(
    list.map((m) => ({
      _id: m._id.toString(),
      judul: m.judul,
      mapel: mapelOf(m),
      kelasId: (m.kelas?._id ?? "").toString(),
      kelas: m.kelas?.namaKelas || "-",
      file: namaBerkas(m.fileUrl),
      guru: m.guru?.name || "-",
    }))
  );
}

export const GET = auditable(handleGET);
