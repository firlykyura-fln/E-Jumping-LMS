import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Kelas from "@/models/Kelas";

async function handleGET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  const [totalKelas, totalSiswa, totalGuru, totalPetugas] = await Promise.all([
    Kelas.countDocuments(),
    User.countDocuments({ role: "siswa" }),
    User.countDocuments({ role: "guru" }),
    User.countDocuments({ role: "petugas" }),
  ]);

  return NextResponse.json({
    totalKelas,
    totalSiswa,
    totalGuru,
    totalPetugas,
  });
}

export const GET = auditable(handleGET);
