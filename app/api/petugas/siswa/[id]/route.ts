import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import User from "@/models/User";
import "@/models/Kelas";
import { hitungNilaiSiswa } from "@/lib/siswaNilai";
import { idStr } from "@/lib/petugasData";

async function handleGET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await requirePetugas(["Kurikulum"]);
  if (!session) return unauthorized();
  if (!validId(params.id)) return notFound();

  await connectDB();

  const siswa: any = await User.findOne({ _id: params.id, role: "siswa" })
    .select("name username kelas")
    .populate("kelas", "namaKelas tahunAjaran");
  if (!siswa) return notFound("Siswa tidak ditemukan");

  const kelasId = siswa.kelas ? idStr(siswa.kelas) : null;
  const { rekap } = await hitungNilaiSiswa(params.id, kelasId);

  return NextResponse.json({
    siswa: {
      _id: siswa._id.toString(),
      name: siswa.name,
      nis: siswa.username,
      kelas: siswa.kelas?.namaKelas || "-",
      tahunAjaran: siswa.kelas?.tahunAjaran || "",
    },
    rekap,
  });
}

export const GET = auditable(handleGET);
