import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Ujian from "@/models/Ujian";
import HasilUjian from "@/models/HasilUjian";
import User from "@/models/User";
import { soalTerurut } from "@/lib/ujian";

/**
 * Review lengkap jawaban satu siswa (PG + essay) untuk guru pemilik ujian/kuis.
 * Hanya baca; penilaian essay tetap lewat endpoint koreksi.
 */
async function handleGET(
  _req: NextRequest,
  { params }: { params: { id: string; hasilId: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  if (!isValidObjectId(params.id) || !isValidObjectId(params.hasilId)) {
    return NextResponse.json({ message: "Hasil ujian tidak ditemukan" }, { status: 404 });
  }

  await connectDB();
  const ujian: any = await Ujian.findOne({ _id: params.id, guru: session.user.id });
  if (!ujian) return NextResponse.json({ message: "Ujian tidak ditemukan" }, { status: 404 });

  const hasil: any = await HasilUjian.findOne({ _id: params.hasilId, ujian: params.id, status: "Selesai" });
  if (!hasil) return NextResponse.json({ message: "Hasil ujian tidak ditemukan" }, { status: 404 });

  const siswa: any = await User.findById(hasil.siswa).select("name username");
  const soalList = await soalTerurut(params.id);
  const jawabMap = new Map<string, any>();
  hasil.jawaban.forEach((j: any) => jawabMap.set(j.soal.toString(), j));

  const soal = soalList.map((s, i) => {
    const j = jawabMap.get(s._id.toString());
    const jawabanSiswa: string = (j?.jawaban ?? "").toString();
    if (s.tipe === "essay") {
      return {
        no: i + 1,
        tipe: "essay" as const,
        pertanyaan: s.pertanyaan,
        jawabanSiswa,
        nilai: typeof j?.nilai === "number" ? j.nilai : null,
      };
    }
    return {
      no: i + 1,
      tipe: "pg" as const,
      pertanyaan: s.pertanyaan,
      pilihan: (s.pilihan || []).map((p: any) => ({ label: p.label, teks: p.teks })),
      jawabanSiswa,
      jawabanBenar: s.jawabanBenar,
      benar: jawabanSiswa !== "" && jawabanSiswa === s.jawabanBenar,
    };
  });

  const durasiMenit =
    hasil.selesaiAt && hasil.mulaiAt
      ? Math.max(1, Math.round((new Date(hasil.selesaiAt).getTime() - new Date(hasil.mulaiAt).getTime()) / 60000))
      : 0;

  return NextResponse.json({
    judul: ujian.judul,
    nama: siswa?.name || "-",
    username: siswa?.username || "-",
    skor: hasil.skor,
    total: hasil.total,
    benar: hasil.benar,
    salah: hasil.salah,
    kosong: hasil.kosong,
    perluKoreksi: !!hasil.perluKoreksi,
    mulaiAt: hasil.mulaiAt,
    selesaiAt: hasil.selesaiAt,
    durasiMenit,
    soal,
  });
}

export const GET = auditable(handleGET);
