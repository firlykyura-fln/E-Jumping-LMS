import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import User from "@/models/User";
import "@/models/Kelas";
import { hitungNilaiSiswa } from "@/lib/siswaNilai";
import { KKM } from "@/lib/siswa";
import { idStr } from "@/lib/petugasData";
import { parsePeriode } from "@/lib/semester";

async function handleGET(
  req: Request,
  { params }: { params: { siswaId: string } }
) {
  const session = await requirePetugas(["Kurikulum"]);
  if (!session) return unauthorized();
  if (!validId(params.siswaId)) return notFound();

  await connectDB();

  const siswa: any = await User.findOne({ _id: params.siswaId, role: "siswa" })
    .select("name username kelas")
    .populate("kelas", "namaKelas");
  if (!siswa) return notFound("Siswa tidak ditemukan");

  const { searchParams } = new URL(req.url);
  const periode = parsePeriode(searchParams.get("periode")); // null = semua semester
  const { rekap } = await hitungNilaiSiswa(
    params.siswaId,
    siswa.kelas ? idStr(siswa.kelas) : null,
    { periode: periode?.kode }
  );
  const mapel = searchParams.get("mapel") || rekap[0]?.mapel || "";
  const baris = rekap.find((r) => r.mapel === mapel) || null;

  return NextResponse.json({
    siswa: {
      _id: siswa._id.toString(),
      name: siswa.name,
      nis: siswa.username,
      kelas: siswa.kelas?.namaKelas || "-",
    },
    mapel,
    periode: periode?.label || "Semua semester",
    nilai: baris,
    kkm: KKM,
    bobot: { tugas: 50, ujian: 50 },
    generatedAt: new Date().toISOString(),
  });
}

export const GET = auditable(handleGET);
