import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Ujian from "@/models/Ujian";
import { tentukanMapelUjian } from "@/lib/ujianMapel";
import { TIPE_KUIS, TIPE_UJIAN, filterKategori, parseKategori } from "@/lib/ujian";

/** GET /api/guru/ujian?kategori=ujian|kuis  (default: ujian) */
async function handleGET(req: NextRequest) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const kategori = parseKategori(new URL(req.url).searchParams.get("kategori"));

  await connectDB();
  const ujianList = await Ujian.find({ guru: session.user.id, ...filterKategori(kategori) })
    .populate("kelas", "namaKelas")
    .populate("subject", "nama")
    .sort({ createdAt: -1 });

  return NextResponse.json(ujianList);
}

async function handlePOST(req: NextRequest) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const {
    judul,
    kelas,
    tanggalMulai,
    tanggalSelesai,
    durasiMenit,
    fileSoal,
    subject,
  } = body;

  if (!judul || !kelas) {
    return NextResponse.json(
      { message: "Judul dan kelas wajib diisi" },
      { status: 400 }
    );
  }

  // Kuis selalu bertipe "Kuis"; ujian harus salah satu dari UTS / UAS / Ulangan Harian.
  const kategori = parseKategori(body.kategori);
  const tipeUjian = kategori === "kuis" ? TIPE_KUIS : body.tipeUjian;
  if (kategori === "ujian" && !(TIPE_UJIAN as readonly string[]).includes(tipeUjian)) {
    return NextResponse.json(
      { message: `Tipe ujian harus salah satu dari: ${TIPE_UJIAN.join(", ")}` },
      { status: 400 }
    );
  }

  await connectDB();
  const mapel = await tentukanMapelUjian(session.user.id, subject, true);
  if (mapel.error) return NextResponse.json({ message: mapel.error }, { status: 400 });

  const ujian = await Ujian.create({
    judul,
    kelas,
    guru: session.user.id,
    subject: mapel.id,
    tanggalMulai,
    tanggalSelesai,
    durasiMenit,
    tipeUjian,
    fileSoal,
    status: "Draft",
  });

  return NextResponse.json(ujian, { status: 201 });
}

export const GET = auditable(handleGET);
export const POST = auditable(handlePOST);
