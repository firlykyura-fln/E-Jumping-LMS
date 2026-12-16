import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import User from "@/models/User";
import Kelas from "@/models/Kelas";
import { filterKelasGuru } from "@/lib/guruKelas";

async function isSiswaInGuruClass(siswaId: string, guruId: string) {
  const siswa = await User.findOne({ _id: siswaId, role: "siswa" });
  if (!siswa || !siswa.kelas) return null;
  const kelas = await Kelas.findOne({ _id: siswa.kelas, ...filterKelasGuru(guruId) });
  if (!kelas) return null;
  const isWali = kelas.waliKelas?.toString() === guruId;
  return { siswa, kelas, isWali };
}

async function handleGET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const result = await isSiswaInGuruClass(params.id, session.user.id);
  if (!result) return NextResponse.json({ message: "Siswa tidak ditemukan" }, { status: 404 });

  return NextResponse.json({
    siswa: result.siswa,
    kelas: result.kelas,
    isWali: result.isWali,
  });
}

async function handlePUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const result = await isSiswaInGuruClass(params.id, session.user.id);
  if (!result) return NextResponse.json({ message: "Siswa tidak ditemukan" }, { status: 404 });

  if (!result.isWali)
    return NextResponse.json({ message: "Hanya wali kelas yang dapat mengubah data siswa" }, { status: 403 });

  const body = await req.json();
  const { name, username, catatan } = body;

  const updated = await User.findByIdAndUpdate(
    params.id,
    { name, username },
    { new: true }
  );

  return NextResponse.json({ ...updated?.toObject(), catatan: catatan || "" });
}

async function handleDELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const result = await isSiswaInGuruClass(params.id, session.user.id);
  if (!result) return NextResponse.json({ message: "Siswa tidak ditemukan" }, { status: 404 });

  if (!result.isWali)
    return NextResponse.json({ message: "Hanya wali kelas yang dapat menghapus siswa" }, { status: 403 });

  await User.findByIdAndDelete(params.id);

  return NextResponse.json({ message: "Siswa berhasil dihapus" });
}

export const GET = auditable(handleGET);
export const PUT = auditable(handlePUT);
export const DELETE = auditable(handleDELETE);
