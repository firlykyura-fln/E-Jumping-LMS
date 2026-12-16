import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Soal from "@/models/Soal";
import Ujian from "@/models/Ujian";
import { bersihkanSoal, rapikanUrutan, sudahDikerjakan } from "@/lib/ujian";

async function ownsSoal(soalId: string, guruId: string) {
  const soal = await Soal.findById(soalId);
  if (!soal) return null;
  const ujian = await Ujian.findOne({ _id: soal.ujian, guru: guruId });
  if (!ujian) return null;
  return soal;
}

async function handlePUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const soal = await ownsSoal(params.id, session.user.id);
  if (!soal) return NextResponse.json({ message: "Soal tidak ditemukan" }, { status: 404 });

  if (await sudahDikerjakan(soal.ujian.toString())) {
    return NextResponse.json({ message: "Ujian sudah dikerjakan siswa, soal tidak bisa diubah" }, { status: 409 });
  }

  const body = await req.json();
  const cek = bersihkanSoal(body);
  if ("error" in cek) return NextResponse.json({ message: cek.error }, { status: 400 });

  const updated = await Soal.findByIdAndUpdate(params.id, cek.data, { new: true });
  await rapikanUrutan(soal.ujian.toString());

  return NextResponse.json(updated);
}

async function handleDELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const soal = await ownsSoal(params.id, session.user.id);
  if (!soal) return NextResponse.json({ message: "Soal tidak ditemukan" }, { status: 404 });

  if (await sudahDikerjakan(soal.ujian.toString())) {
    return NextResponse.json({ message: "Ujian sudah dikerjakan siswa, soal tidak bisa dihapus" }, { status: 409 });
  }

  await Soal.findByIdAndDelete(params.id);
  await rapikanUrutan(soal.ujian.toString());

  return NextResponse.json({ message: "Soal berhasil dihapus" });
}

export const PUT = auditable(handlePUT);
export const DELETE = auditable(handleDELETE);
