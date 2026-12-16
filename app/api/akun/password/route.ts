import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { authOptions } from "@/lib/authOptions";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { catatLog, infoKlien } from "@/lib/auditCore";

// Semua peran boleh mengganti password miliknya sendiri.
async function handlePOST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { passwordLama, passwordBaru } = await req.json();

  if (!passwordLama || !passwordBaru) {
    return NextResponse.json({ message: "Semua kolom wajib diisi" }, { status: 400 });
  }
  if (String(passwordBaru).length < 6) {
    return NextResponse.json({ message: "Password baru minimal 6 karakter" }, { status: 400 });
  }
  if (passwordLama === passwordBaru) {
    return NextResponse.json(
      { message: "Password baru harus berbeda dari password lama" },
      { status: 400 }
    );
  }

  await connectDB();

  const user = await User.findById(session.user.id);
  if (!user) return NextResponse.json({ message: "Akun tidak ditemukan" }, { status: 404 });

  const cocok = await bcrypt.compare(passwordLama, user.password);
  if (!cocok) {
    await catatLog({
      aktorId: session.user.id,
      aktorNama: session.user.name || session.user.username,
      aktorUsername: session.user.username,
      aktorRole: session.user.role,
      aktorJabatan: session.user.jabatan,
      aksi: "Gagal mengganti password (password lama salah)",
      kategori: "akun",
      entitas: "password",
      level: "warning",
      status: "gagal",
      metode: "POST",
      path: "/api/akun/password",
      ...infoKlien(req.headers),
    });
    return NextResponse.json({ message: "Password lama salah" }, { status: 400 });
  }

  user.password = await bcrypt.hash(passwordBaru, 10);
  await user.save();

  return NextResponse.json({ message: "Password berhasil diganti" });
}

export const POST = auditable(handlePOST);
