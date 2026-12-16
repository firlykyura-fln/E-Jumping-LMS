import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, validId } from "@/lib/petugas";
import Laporan from "@/models/Laporan";
import Kelas from "@/models/Kelas";
import { simpanBerkas } from "@/lib/berkas";
import { daftarPeriode, parsePeriode } from "@/lib/semester";
import { buatLaporan, TIPE_LAPORAN, TipeLaporan } from "@/lib/laporanExcel";

export const runtime = "nodejs";

async function handleGET() {
  const session = await requirePetugas(["Kepala Sekolah"]);
  if (!session) return unauthorized();
  await connectDB();

  const [laporan, kelas]: any[] = await Promise.all([
    Laporan.find().sort({ createdAt: -1 }).limit(30),
    Kelas.find().select("namaKelas").sort({ namaKelas: 1 }),
  ]);

  return NextResponse.json({
    laporan: laporan.map((l: any) => ({
      _id: l._id.toString(),
      nama: l.nama,
      tipe: l.tipe,
      kelasNama: l.kelasNama,
      semester: l.semester,
      createdAt: l.createdAt,
    })),
    kelas: kelas.map((k: any) => ({ _id: k._id.toString(), namaKelas: k.namaKelas })),
    tipe: TIPE_LAPORAN,
    // Semester dihitung dari tanggal (lihat lib/semester.ts); "semua" = semua semester
    semester: [
      ...daftarPeriode().map((p) => ({ kode: p.kode, label: p.label })),
      { kode: "semua", label: "Semua Semester" },
    ],
  });
}

async function handlePOST(req: Request) {
  const session = await requirePetugas(["Kepala Sekolah"]);
  if (!session) return unauthorized();

  const body = await req.json().catch(() => ({}));
  const tipe = body.tipe as TipeLaporan;
  // body.semester = kode semester ("2026-1") atau "semua"
  const periode = parsePeriode(String(body.semester || ""));
  const kelasId = body.kelas ? String(body.kelas) : "";

  if (!TIPE_LAPORAN.includes(tipe)) {
    return NextResponse.json({ message: "Tipe laporan tidak valid" }, { status: 400 });
  }
  if (kelasId && !validId(kelasId)) {
    return NextResponse.json({ message: "Kelas tidak valid" }, { status: 400 });
  }

  await connectDB();

  let kelasNama = "Semua Kelas";
  if (kelasId) {
    const k: any = await Kelas.findById(kelasId).select("namaKelas");
    if (!k) return NextResponse.json({ message: "Kelas tidak ditemukan" }, { status: 404 });
    kelasNama = k.namaKelas;
  }

  // Summary Proyek tidak dipisah per semester, jadi tidak ikut disaring dan diberi label jujur.
  const dipakai = tipe === "Summary Proyek" ? null : periode;
  const semester = dipakai ? dipakai.label : "Semua semester";

  const buffer = await buatLaporan(tipe, {
    kelasId: kelasId || undefined,
    kelasNama,
    semester,
    periode: dipakai?.kode ?? null,
  });

  const slug = (t: string) => t.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "");
  const nama = `Laporan_${slug(tipe)}_${slug(kelasNama)}${dipakai ? "_" + dipakai.kode : ""}.xlsx`;
  const fileName = `${Date.now()}-${nama}`;

  await simpanBerkas("laporan", fileName, Buffer.from(buffer as any));

  const doc = await Laporan.create({
    nama,
    tipe,
    kelas: kelasId || null,
    kelasNama,
    semester,
    fileName,
    dibuatOleh: session.user.id,
  });

  return NextResponse.json({ _id: doc._id.toString(), nama }, { status: 201 });
}

export const GET = auditable(handleGET);
export const POST = auditable(handlePOST);
