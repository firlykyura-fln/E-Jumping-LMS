import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/requireAdmin";
import User from "@/models/User";
import { validId } from "@/lib/petugas";

async function handleGET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (!validId(params.id)) return NextResponse.json({ message: "Admin tidak ditemukan" }, { status: 404 });

  await connectDB();
  const admin = await User.findOne({ _id: params.id, role: "admin" });
  if (!admin) return NextResponse.json({ message: "Admin tidak ditemukan" }, { status: 404 });

  return NextResponse.json(admin);
}

async function handlePUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (!validId(params.id)) return NextResponse.json({ message: "Admin tidak ditemukan" }, { status: 404 });

  const body = await req.json();
  const { name, username, password, email } = body;

  if (!name || !username) {
    return NextResponse.json({ message: "Nama dan username wajib diisi" }, { status: 400 });
  }
  if (password && String(password).length < 6) {
    return NextResponse.json({ message: "Password minimal 6 karakter" }, { status: 400 });
  }

  await connectDB();

  const dipakai = await User.findOne({
    username: String(username).trim(),
    _id: { $ne: params.id },
  });
  if (dipakai) {
    return NextResponse.json({ message: "Username sudah digunakan" }, { status: 400 });
  }

  const updateData: Record<string, unknown> = { name, username, email };
  if (password) updateData.password = await bcrypt.hash(password, 10);

  const updated = await User.findOneAndUpdate(
    { _id: params.id, role: "admin" },
    updateData,
    { new: true }
  );
  if (!updated) return NextResponse.json({ message: "Admin tidak ditemukan" }, { status: 404 });

  return NextResponse.json(updated);
}

async function handleDELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (!validId(params.id)) return NextResponse.json({ message: "Admin tidak ditemukan" }, { status: 404 });

  if (params.id === session.user.id) {
    return NextResponse.json(
      { message: "Kamu tidak bisa menghapus akunmu sendiri" },
      { status: 400 }
    );
  }

  await connectDB();

  const jumlah = await User.countDocuments({ role: "admin" });
  if (jumlah <= 1) {
    return NextResponse.json(
      { message: "Harus ada minimal satu admin" },
      { status: 400 }
    );
  }

  await User.findOneAndDelete({ _id: params.id, role: "admin" });

  return NextResponse.json({ message: "Admin berhasil dihapus" });
}

export const GET = auditable(handleGET);
export const PUT = auditable(handlePUT);
export const DELETE = auditable(handleDELETE);
