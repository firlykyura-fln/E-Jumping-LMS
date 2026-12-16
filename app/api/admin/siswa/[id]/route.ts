import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/requireAdmin";
import User from "@/models/User";
import { cekKelasPenuh } from "@/lib/akademik";

async function handleGET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const siswa = await User.findOne({ _id: params.id, role: "siswa" });
  if (!siswa) return NextResponse.json({ message: "Siswa tidak ditemukan" }, { status: 404 });

  return NextResponse.json(siswa);
}

async function handlePUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { name, username, password, kelas, email } = body;

  await connectDB();

  if (kelas) {
    // Memindah siswa ke kelas lain: kelas tujuan harus masih punya tempat
    const penuh = await cekKelasPenuh(String(kelas), params.id);
    if (penuh) return NextResponse.json({ message: penuh }, { status: 400 });
  }

  const updateData: Record<string, unknown> = {
    name,
    username,
    kelas: kelas || null,
    email,
  };

  if (password) {
    updateData.password = await bcrypt.hash(password, 10);
  }

  const updated = await User.findOneAndUpdate(
    { _id: params.id, role: "siswa" },
    updateData,
    { new: true }
  );

  if (!updated) return NextResponse.json({ message: "Siswa tidak ditemukan" }, { status: 404 });

  return NextResponse.json(updated);
}

async function handleDELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  await User.findOneAndDelete({ _id: params.id, role: "siswa" });

  return NextResponse.json({ message: "Siswa berhasil dihapus" });
}

export const GET = auditable(handleGET);
export const PUT = auditable(handlePUT);
export const DELETE = auditable(handleDELETE);
