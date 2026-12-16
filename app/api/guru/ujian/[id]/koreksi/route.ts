import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Ujian from "@/models/Ujian";
import Soal from "@/models/Soal";
import HasilUjian from "@/models/HasilUjian";
import User from "@/models/User";
import { selesaikanKadaluarsa } from "@/lib/siswa";

/** Daftar siswa yang sudah mengerjakan ujian ini + status koreksi essay. */
async function handleGET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const ujian: any = await Ujian.findOne({ _id: params.id, guru: session.user.id }).populate("kelas", "namaKelas");
  if (!ujian) return NextResponse.json({ message: "Ujian tidak ditemukan" }, { status: 404 });

  // Siswa yang waktunya habis tapi belum menutup ujian ikut diselesaikan dulu.
  await selesaikanKadaluarsa([params.id]);

  const [jumlahEssay, hasilList]: [number, any[]] = await Promise.all([
    Soal.countDocuments({ ujian: params.id, tipe: "essay" }),
    HasilUjian.find({ ujian: params.id, status: "Selesai" }).populate({ path: "siswa", model: "User", select: "name username" }),
  ]);

  const peserta = hasilList
    .map((h) => ({
      hasilId: h._id.toString(),
      nama: h.siswa?.name || "-",
      username: h.siswa?.username || "-",
      skor: h.skor,
      perluKoreksi: !!h.perluKoreksi,
    }))
    .sort((a, b) => a.nama.localeCompare(b.nama));

  return NextResponse.json({
    judul: ujian.judul,
    kelas: ujian.kelas?.namaKelas || "-",
    jumlahEssay,
    peserta,
  });
}

export const GET = auditable(handleGET);
