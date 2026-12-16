import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/requireAdmin";
import User from "@/models/User";

async function handleGET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const petugas = await User.findOne({ _id: params.id, role: "petugas" });
  if (!petugas) return NextResponse.json({ message: "Petugas tidak ditemukan" }, { status: 404 });

  return NextResponse.json(petugas);
}

async function handlePUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { name, username, password, jabatan, email } = body;

  await connectDB();

  const updateData: Record<string, unknown> = {
    name,
    username,
    jabatan,
    email,
  };

  if (password) {
    updateData.password = await bcrypt.hash(password, 10);
  }

  const updated = await User.findOneAndUpdate(
    { _id: params.id, role: "petugas" },
    updateData,
    { new: true }
  );

  if (!updated) return NextResponse.json({ message: "Petugas tidak ditemukan" }, { status: 404 });

  return NextResponse.json(updated);
}

async function handleDELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  await User.findOneAndDelete({ _id: params.id, role: "petugas" });

  return NextResponse.json({ message: "Petugas berhasil dihapus" });
}

export const GET = auditable(handleGET);
export const PUT = auditable(handlePUT);
export const DELETE = auditable(handleDELETE);
