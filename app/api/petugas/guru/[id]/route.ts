import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import User from "@/models/User";
import Kelas from "@/models/Kelas";
import Ujian from "@/models/Ujian";
import Material from "@/models/Material";
import { filterKelasGuru } from "@/lib/guruKelas";
import { namaBerkas } from "@/lib/petugasData";

async function handleGET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await requirePetugas(["Kurikulum"]);
  if (!session) return unauthorized();
  if (!validId(params.id)) return notFound();

  await connectDB();

  const guru: any = await User.findOne({ _id: params.id, role: "guru" }).select(
    "name username mataPelajaran"
  );
  if (!guru) return notFound("Guru tidak ditemukan");

  const [kelas, materi, ujian]: any[] = await Promise.all([
    Kelas.find(filterKelasGuru(params.id)).select("namaKelas").sort({ namaKelas: 1 }),
    Material.find({ guru: params.id }).populate("kelas", "namaKelas").sort({ createdAt: -1 }).limit(20),
    Ujian.find({ guru: params.id }).populate("kelas", "namaKelas").sort({ createdAt: -1 }).limit(20),
  ]);

  const karya = [
    ...materi.map((m: any) => ({
      id: m._id.toString(),
      jenis: "Materi",
      judul: m.judul,
      kelas: m.kelas?.namaKelas || "-",
      status: "",
      tanggal: null,
      berkas: namaBerkas(m.fileUrl),
      waktu: m.createdAt,
    })),
    ...ujian.map((u: any) => ({
      id: u._id.toString(),
      jenis: "Ujian",
      judul: u.judul,
      kelas: u.kelas?.namaKelas || "-",
      status: u.status,
      tanggal: u.tanggalMulai ? new Date(u.tanggalMulai).toISOString() : null,
      berkas: "",
      waktu: u.createdAt,
    })),
  ].sort((a, b) => new Date(b.waktu).getTime() - new Date(a.waktu).getTime());

  return NextResponse.json({
    guru: {
      _id: guru._id.toString(),
      name: guru.name,
      username: guru.username,
      mapel: guru.mataPelajaran || "",
    },
    kelas: kelas.map((k: any) => ({ _id: k._id.toString(), namaKelas: k.namaKelas })),
    karya,
  });
}

export const GET = auditable(handleGET);
