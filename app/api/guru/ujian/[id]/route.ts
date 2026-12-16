import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Ujian from "@/models/Ujian";
import Soal from "@/models/Soal";
import HasilUjian from "@/models/HasilUjian";
import { TIPE_KUIS, parseKategori } from "@/lib/ujian";
import { tentukanMapelUjian } from "@/lib/ujianMapel";

async function handleGET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const ujian = await Ujian.findOne({ _id: params.id, guru: session.user.id }).populate(
    "kelas",
    "namaKelas"
  );
  if (!ujian) return NextResponse.json({ message: "Ujian tidak ditemukan" }, { status: 404 });

  return NextResponse.json(ujian);
}

async function handlePUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const {
    judul,
    kelas,
    tanggalMulai,
    tanggalSelesai,
    durasiMenit,
    tipeUjian,
    status,
    subject,
  } = body;

  const update: Record<string, unknown> = {
    judul,
    kelas,
    tanggalMulai,
    tanggalSelesai,
    durasiMenit,
    status,
  };

  if (parseKategori(body.kategori) === "kuis") {
    update.tipeUjian = TIPE_KUIS; // kuis tetap kuis
  } else {
    if (tipeUjian === TIPE_KUIS) {
      return NextResponse.json(
        { message: "Kuis dikelola dari menu Assessment" },
        { status: 400 }
      );
    }
    update.tipeUjian = tipeUjian;
  }

  await connectDB();
  // Mapel hanya diubah bila dikirim; ujian lama tanpa mapel tetap memakai mapel guru.
  if (subject) {
    const mapel = await tentukanMapelUjian(session.user.id, subject, false);
    if (mapel.error) return NextResponse.json({ message: mapel.error }, { status: 400 });
    update.subject = mapel.id;
  }

  const updated = await Ujian.findOneAndUpdate(
    { _id: params.id, guru: session.user.id },
    update,
    { new: true }
  );

  if (!updated) return NextResponse.json({ message: "Ujian tidak ditemukan" }, { status: 404 });

  return NextResponse.json(updated);
}

async function handleDELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  // Hanya hapus soal & hasil bila ujian ini memang milik guru yang login.
  const dihapus = await Ujian.findOneAndDelete({ _id: params.id, guru: session.user.id });
  if (!dihapus) return NextResponse.json({ message: "Ujian tidak ditemukan" }, { status: 404 });
  await Promise.all([
    Soal.deleteMany({ ujian: params.id }),
    HasilUjian.deleteMany({ ujian: params.id }),
  ]);

  return NextResponse.json({ message: "Ujian berhasil dihapus" });
}

export const GET = auditable(handleGET);
export const PUT = auditable(handlePUT);
export const DELETE = auditable(handleDELETE);
