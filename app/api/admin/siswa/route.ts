import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/requireAdmin";
import User from "@/models/User";
import { cekKelasPenuh } from "@/lib/akademik";

async function handleGET() {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const siswaList = await User.find({ role: "siswa" })
    .populate("kelas", "namaKelas")
    .sort({ createdAt: -1 });

  return NextResponse.json(siswaList);
}

async function handlePOST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { name, username, password, kelas, email } = body;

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

  const penuh = kelas ? await cekKelasPenuh(String(kelas)) : null;
  if (penuh) return NextResponse.json({ message: penuh }, { status: 400 });

  const hashedPassword = await bcrypt.hash(password, 10);

  const siswa = await User.create({
    name,
    username,
    password: hashedPassword,
    email,
    role: "siswa",
    kelas: kelas || null,
  });

  return NextResponse.json(siswa, { status: 201 });
}

export const GET = auditable(handleGET);
export const POST = auditable(handlePOST);
