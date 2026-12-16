import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import Material from "@/models/Material";
import "@/models/Kelas";
import "@/models/Subject";
import User from "@/models/User";
import { namaBerkas } from "@/lib/petugasData";
import { mapelOf, fileMeta } from "@/lib/siswa";

async function handleGET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await requirePetugas(["Kurikulum"]);
  if (!session) return unauthorized();
  if (!validId(params.id)) return notFound();
  await connectDB();
  void User;

  const m: any = await Material.findById(params.id)
    .populate("kelas", "namaKelas")
    .populate("guru", "name mataPelajaran")
    .populate("subject", "nama");
  if (!m) return notFound("Materi tidak ditemukan");

  const meta = await fileMeta(m.fileUrl);

  return NextResponse.json({
    _id: m._id.toString(),
    judul: m.judul,
    mapel: mapelOf(m),
    kelas: m.kelas?.namaKelas || "-",
    guru: m.guru?.name || "-",
    deskripsi: m.konten || "",
    fileUrl: m.fileUrl || "",
    file: namaBerkas(m.fileUrl),
    ext: meta.ext,
    ukuran: meta.size ? meta.sizeLabel : "",
    tanggalUnggah: m.createdAt ? new Date(m.createdAt).toISOString() : null,
  });
}

export const GET = auditable(handleGET);
