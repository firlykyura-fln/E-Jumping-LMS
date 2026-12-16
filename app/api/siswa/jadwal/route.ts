import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireSiswaSession } from "@/lib/requireSiswa";
import { getSiswa, kelasIdOf } from "@/lib/siswa";
import { ambilJadwal } from "@/lib/jadwal";

// Jadwal pelajaran kelas siswa yang sedang login.
async function handleGET() {
  const session = await requireSiswaSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const siswa = await getSiswa(session.user.id);
  const kelasId = kelasIdOf(siswa);
  if (!kelasId) return NextResponse.json({ kelas: null, jadwal: [] });

  const jadwal = await ambilJadwal({ kelas: kelasId });
  return NextResponse.json({ kelas: siswa.kelas.namaKelas ?? null, jadwal });
}

export const GET = auditable(handleGET);
