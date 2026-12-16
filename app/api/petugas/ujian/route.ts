import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import Ujian from "@/models/Ujian";
import "@/models/Kelas";
import User from "@/models/User";

async function handleGET() {
  const session = await requirePetugas(["Kurikulum"]);
  if (!session) return unauthorized();
  await connectDB();
  void User;

  const list: any[] = await Ujian.find()
    .populate("kelas", "namaKelas")
    .populate("guru", "name")
    .sort({ createdAt: -1 });

  return NextResponse.json(
    list.map((u) => ({
      _id: u._id.toString(),
      judul: u.judul,
      kelasId: (u.kelas?._id ?? "").toString(),
      kelas: u.kelas?.namaKelas || "-",
      guru: u.guru?.name || "-",
      tanggal: u.tanggalMulai ? new Date(u.tanggalMulai).toISOString() : null,
      status: u.status,
    }))
  );
}

export const GET = auditable(handleGET);
