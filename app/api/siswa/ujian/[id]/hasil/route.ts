import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireSiswaSession } from "@/lib/requireSiswa";
import { findHasil, ensureFinalized, mapelOf } from "@/lib/siswa";
import Ujian from "@/models/Ujian";

/**
 * Status pengerjaan ujian/kuis untuk siswa.
 * Siswa TIDAK menerima skor, jumlah benar/salah, kunci jawaban, maupun nilai per soal.
 */
async function handleGET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireSiswaSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const ujian: any = await Ujian.findById(params.id)
    .populate("subject", "nama")
    .populate("guru", "mataPelajaran");
  const hasil: any = await findHasil(params.id, session.user.id);
  if (!ujian || !hasil) {
    return NextResponse.json({ message: "Hasil ujian tidak ditemukan" }, { status: 404 });
  }

  await ensureFinalized(hasil, ujian);
  if (hasil.status !== "Selesai") {
    return NextResponse.json({ message: "Ujian belum diselesaikan" }, { status: 409 });
  }

  const durasiMenit = hasil.selesaiAt
    ? Math.max(1, Math.round((new Date(hasil.selesaiAt).getTime() - new Date(hasil.mulaiAt).getTime()) / 60000))
    : 0;

  return NextResponse.json({
    kuis: ujian.tipeUjian === "Kuis",
    judul: ujian.judul,
    mapel: mapelOf(ujian),
    total: hasil.total,
    mulaiAt: hasil.mulaiAt,
    selesaiAt: hasil.selesaiAt,
    durasiMenit,
    statusNilai: hasil.perluKoreksi ? "Menunggu Penilaian" : "Sudah Dinilai",
  });
}

export const GET = auditable(handleGET);
