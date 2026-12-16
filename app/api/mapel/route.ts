import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { connectDB } from "@/lib/mongodb";
import Subject from "@/models/Subject";

// Daftar mata pelajaran untuk semua role yang sudah login (dipakai dropdown di portal guru/siswa/petugas).
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  await connectDB();
  const list: any[] = await Subject.find().sort({ nama: 1 }).select("nama kode");
  return NextResponse.json(
    list.map((s) => ({ _id: s._id.toString(), nama: s.nama, kode: s.kode || "" }))
  );
}
