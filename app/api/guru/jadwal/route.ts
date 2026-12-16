import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import User from "@/models/User";
import "@/models/Subject";
import { ambilJadwal } from "@/lib/jadwal";
import { DEFAULT_MAX_KELAS, jumlahKelasGuru } from "@/lib/akademik";

// Jadwal mengajar milik guru yang sedang login (Senin–Jumat).
async function handleGET() {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const [guru, jadwal, jumlahKelas]: any[] = await Promise.all([
    User.findById(session.user.id).select("mapel maxKelas").populate("mapel", "nama"),
    ambilJadwal({ guru: session.user.id }),
    jumlahKelasGuru(session.user.id),
  ]);

  return NextResponse.json({
    jadwal,
    mapel: (guru?.mapel || []).map((m: any) => ({ _id: m._id.toString(), nama: m.nama })),
    jumlahKelas,
    maxKelas: guru?.maxKelas ?? DEFAULT_MAX_KELAS,
  });
}

export const GET = auditable(handleGET);
