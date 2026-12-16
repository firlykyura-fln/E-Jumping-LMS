import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireSiswaSession } from "@/lib/requireSiswa";
import { getSiswa, kelasIdOf, mapelOf, findHasil, ensureFinalized, batasAkhir } from "@/lib/siswa";
import Ujian from "@/models/Ujian";
import { soalTerurut } from "@/lib/ujian";
import HasilUjian from "@/models/HasilUjian";

/** Mulai ujian, atau lanjutkan jika sudah pernah dimulai. */
async function handlePOST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireSiswaSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const siswa = await getSiswa(session.user.id);
  const kelasId = kelasIdOf(siswa);

  const ujian: any = await Ujian.findById(params.id)
    .populate("subject", "nama")
    .populate("guru", "mataPelajaran");
  if (!ujian || ujian.status === "Draft" || !kelasId || ujian.kelas.toString() !== kelasId) {
    return NextResponse.json({ message: "Ujian tidak ditemukan" }, { status: 404 });
  }

  let hasil: any = await findHasil(params.id, session.user.id);
  if (hasil) await ensureFinalized(hasil, ujian);
  if (hasil?.status === "Selesai") {
    return NextResponse.json({ selesai: true });
  }

  const soalList: any[] = await soalTerurut(params.id);

  if (!hasil) {
    const now = new Date();
    if (ujian.status !== "Aktif") {
      return NextResponse.json({ message: "Ujian sudah berakhir" }, { status: 403 });
    }
    if (ujian.tanggalMulai && new Date(ujian.tanggalMulai) > now) {
      return NextResponse.json({ message: "Ujian belum dimulai" }, { status: 403 });
    }
    if (ujian.tanggalSelesai && new Date(ujian.tanggalSelesai) < now) {
      return NextResponse.json({ message: "Waktu ujian sudah ditutup" }, { status: 403 });
    }
    if (soalList.length === 0) {
      return NextResponse.json({ message: "Ujian ini belum memiliki soal" }, { status: 400 });
    }
    try {
      hasil = await HasilUjian.create({
        ujian: params.id,
        siswa: session.user.id,
        mulaiAt: now,
        total: soalList.length,
      });
    } catch (e: any) {
      if (e?.code !== 11000) throw e; // sudah dibuat oleh request lain
      hasil = await findHasil(params.id, session.user.id);
    }
  }

  const sisaDetik = Math.max(
    0,
    Math.floor((batasAkhir(ujian, hasil).getTime() - Date.now()) / 1000)
  );

  return NextResponse.json({
    ujian: {
      _id: ujian._id.toString(),
      judul: ujian.judul,
      mapel: mapelOf(ujian),
      durasiMenit: ujian.durasiMenit ?? 90,
    },
    // jawabanBenar sengaja TIDAK dikirim ke siswa
    soal: soalList.map((s) => ({
      _id: s._id.toString(),
      tipe: s.tipe === "essay" ? "essay" : "pg",
      pertanyaan: s.pertanyaan,
      pilihan: s.tipe === "essay" ? [] : s.pilihan,
    })),
    jawaban: hasil.jawaban.map((j: any) => ({
      soal: j.soal.toString(),
      jawaban: j.jawaban,
      ragu: j.ragu,
    })),
    sisaDetik,
  });
}

export const POST = auditable(handlePOST);
