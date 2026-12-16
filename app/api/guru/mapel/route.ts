import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import User from "@/models/User";
import "@/models/Subject";

/** Mata pelajaran yang diampu guru yang sedang login (dipakai filter di halaman Nilai). */
async function handleGET() {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const guru: any = await User.findById(session.user.id).populate("mapel", "nama kode");
  const list = (guru?.mapel ?? []).map((m: any) => ({
    _id: m._id.toString(),
    nama: m.nama,
    kode: m.kode || "",
  }));
  return NextResponse.json(list);
}

export const GET = auditable(handleGET);
