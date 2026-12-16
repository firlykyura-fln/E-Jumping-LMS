import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import User from "@/models/User";
import { hitungNilaiSiswa } from "@/lib/siswaNilai";
import { KKM } from "@/lib/siswa";
import { parsePeriode } from "@/lib/semester";

// Nilai akhir dihitung langsung dari tugas dan ujian (tidak disimpan),
// sehingga "Generate" selalu memakai data terbaru.
async function handleGET(req: Request) {
  const session = await requirePetugas(["Kurikulum", "Kepala Sekolah"]);
  if (!session) return unauthorized();

  const { searchParams } = new URL(req.url);
  const kelas = searchParams.get("kelas") || "";
  const mapel = searchParams.get("mapel") || "";
  const periode = parsePeriode(searchParams.get("periode")); // null = semua semester
  if (!validId(kelas) || !mapel) {
    return NextResponse.json({ message: "Pilih mapel dan kelas terlebih dahulu" }, { status: 400 });
  }

  await connectDB();

  const siswa: any[] = await User.find({ role: "siswa", kelas })
    .select("name username")
    .sort({ name: 1 });

  const rows: any[] = [];
  const CHUNK = 10;
  for (let i = 0; i < siswa.length; i += CHUNK) {
    const bagian = siswa.slice(i, i + CHUNK);
    const hasil = await Promise.all(
      bagian.map((s) => hitungNilaiSiswa(s._id.toString(), kelas, { periode: periode?.kode }))
    );
    bagian.forEach((s, idx) => {
      const r = hasil[idx].rekap.find((x) => x.mapel === mapel);
      rows.push({
        siswaId: s._id.toString(),
        nama: s.name,
        nis: s.username,
        nilaiTugas: r?.nilaiTugas ?? null,
        nilaiUjian: r?.nilaiUjian ?? null,
        nilaiAkhir: r?.nilaiAkhir ?? null,
        status: r?.status ?? "-",
      });
    });
  }

  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    kkm: KKM,
    mapel,
    kelas,
    periode: periode?.label || "Semua semester",
    rows,
  });
}

export const GET = auditable(handleGET);
