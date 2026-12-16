import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Ujian from "@/models/Ujian";
import HasilUjian from "@/models/HasilUjian";
import User from "@/models/User";
import { soalTerurut, hitungUlang } from "@/lib/ujian";

async function muat(ujianId: string, hasilId: string, guruId: string) {
  if (!isValidObjectId(hasilId)) return null;
  const ujian: any = await Ujian.findOne({ _id: ujianId, guru: guruId });
  if (!ujian) return null;
  const hasil: any = await HasilUjian.findOne({ _id: hasilId, ujian: ujianId, status: "Selesai" });
  if (!hasil) return null;
  return { ujian, hasil };
}

/** Jawaban essay seorang siswa untuk dinilai. */
async function handleGET(
  _req: NextRequest,
  { params }: { params: { id: string; hasilId: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const data = await muat(params.id, params.hasilId, session.user.id);
  if (!data) return NextResponse.json({ message: "Hasil ujian tidak ditemukan" }, { status: 404 });
  const { ujian, hasil } = data;

  const siswa: any = await User.findById(hasil.siswa).select("name username");
  const soalList = await soalTerurut(params.id);
  const jawabMap = new Map<string, any>();
  hasil.jawaban.forEach((j: any) => jawabMap.set(j.soal.toString(), j));

  const essay = soalList
    .map((s, i) => ({ s, no: i + 1 }))
    .filter((x) => x.s.tipe === "essay")
    .map(({ s, no }) => {
      const j = jawabMap.get(s._id.toString());
      return {
        soalId: s._id.toString(),
        no,
        pertanyaan: s.pertanyaan,
        jawaban: j?.jawaban || "",
        nilai: typeof j?.nilai === "number" ? j.nilai : null,
      };
    });

  return NextResponse.json({
    judul: ujian.judul,
    nama: siswa?.name || "-",
    username: siswa?.username || "-",
    skor: hasil.skor,
    totalSoal: soalList.length,
    perluKoreksi: !!hasil.perluKoreksi,
    essay,
  });
}

/** Simpan nilai essay. Body: { nilai: { [soalId]: 0-100 } }. Skor akhir dihitung ulang otomatis. */
async function handlePUT(
  req: NextRequest,
  { params }: { params: { id: string; hasilId: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const data = await muat(params.id, params.hasilId, session.user.id);
  if (!data) return NextResponse.json({ message: "Hasil ujian tidak ditemukan" }, { status: 404 });
  const { hasil } = data;

  const body = await req.json();
  const nilai: Record<string, unknown> = body?.nilai && typeof body.nilai === "object" ? body.nilai : {};

  const soalList = await soalTerurut(params.id);
  const essayIds = new Set(soalList.filter((s) => s.tipe === "essay").map((s) => s._id.toString()));

  for (const [soalId, v] of Object.entries(nilai)) {
    if (!essayIds.has(soalId)) continue;
    if (v === null || v === "") continue; // dibiarkan belum dinilai
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0 || n > 100) {
      return NextResponse.json({ message: "Nilai essay harus angka 0 - 100" }, { status: 400 });
    }
    const j = hasil.jawaban.find((x: any) => x.soal.toString() === soalId);
    if (j) j.nilai = n;
    else hasil.jawaban.push({ soal: soalId, jawaban: "", ragu: false, nilai: n });
  }

  hitungUlang(hasil, soalList);
  hasil.markModified("jawaban");
  await hasil.save();

  return NextResponse.json({ ok: true, skor: hasil.skor, perluKoreksi: hasil.perluKoreksi });
}

export const GET = auditable(handleGET);
export const PUT = auditable(handlePUT);
