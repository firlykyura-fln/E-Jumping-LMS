import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import { daftarSiswa, denganRataRata } from "@/lib/petugasData";

async function handleGET(req: Request) {
  const session = await requirePetugas();
  if (!session) return unauthorized();

  await connectDB();
  const siswa = await daftarSiswa();

  // ?nilai=1 -> sertakan rata-rata nilai (dipakai Kepala Sekolah)
  const { searchParams } = new URL(req.url);
  if (searchParams.get("nilai") === "1") {
    return NextResponse.json(await denganRataRata(siswa));
  }
  return NextResponse.json(siswa);
}

export const GET = auditable(handleGET);
