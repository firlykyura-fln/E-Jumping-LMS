import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import Ujian from "@/models/Ujian";
import Soal from "@/models/Soal";
import HasilUjian from "@/models/HasilUjian";
import { selesaikanKadaluarsa } from "@/lib/siswa";
import "@/models/Kelas";
import User from "@/models/User";
import { namaBerkas } from "@/lib/petugasData";

async function handleGET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await requirePetugas(["Kurikulum"]);
  if (!session) return unauthorized();
  if (!validId(params.id)) return notFound();
  await connectDB();

  const u: any = await Ujian.findById(params.id)
    .populate("kelas", "namaKelas")
    .populate("guru", "name");
  if (!u) return notFound("Ujian tidak ditemukan");

  await selesaikanKadaluarsa([params.id]);

  const kelasId = (u.kelas?._id ?? "").toString();
  const [jumlahSoal, pesertaSelesai, totalSiswa] = await Promise.all([
    Soal.countDocuments({ ujian: params.id }),
    HasilUjian.countDocuments({ ujian: params.id, status: "Selesai" }),
    kelasId ? User.countDocuments({ role: "siswa", kelas: kelasId }) : 0,
  ]);

  const iso = (d: any) => (d ? new Date(d).toISOString() : null);

  return NextResponse.json({
    _id: u._id.toString(),
    judul: u.judul,
    kelas: u.kelas?.namaKelas || "-",
    guru: u.guru?.name || "-",
    status: u.status,
    tanggalMulai: iso(u.tanggalMulai),
    tanggalSelesai: iso(u.tanggalSelesai),
    durasiMenit: u.durasiMenit ?? null,
    tipeUjian: u.tipeUjian || "",
    naskah: namaBerkas(u.fileSoal),
    jumlahSoal,
    pesertaSelesai,
    totalSiswa,
  });
}

export const GET = auditable(handleGET);
