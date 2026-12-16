import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/requireAdmin";
import User from "@/models/User";

async function handleGET() {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const petugasList = await User.find({ role: "petugas" }).sort({ createdAt: -1 });

  return NextResponse.json(petugasList);
}

async function handlePOST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { name, username, password, jabatan, email } = body;

  if (!name || !username || !password) {
    return NextResponse.json(
      { message: "Nama, username, dan password wajib diisi" },
      { status: 400 }
    );
  }

  await connectDB();

  const existing = await User.findOne({ username });
  if (existing) {
    return NextResponse.json({ message: "Username sudah digunakan" }, { status: 400 });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const petugas = await User.create({
    name,
    username,
    password: hashedPassword,
    email,
    role: "petugas",
    jabatan,
  });

  return NextResponse.json(petugas, { status: 201 });
}

export const GET = auditable(handleGET);
export const POST = auditable(handlePOST);
