import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import Proyek from "@/models/Proyek";
import "@/models/Kelas";
import User from "@/models/User";
import { namaBerkas } from "@/lib/petugasData";

async function handleGET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await requirePetugas(["Kurikulum"]);
  if (!session) return unauthorized();
  if (!validId(params.id)) return notFound();
  await connectDB();
  void User;

  const p: any = await Proyek.findById(params.id)
    .populate("kelas", "namaKelas")
    .populate("guru", "name");
  if (!p) return notFound("Proyek tidak ditemukan");

  return NextResponse.json({
    _id: p._id.toString(),
    judul: p.judul,
    kelas: p.kelas?.namaKelas || "-",
    guru: p.guru?.name || "-",
    status: p.status,
    deadline: p.deadline ? new Date(p.deadline).toISOString() : null,
    deskripsi: p.deskripsi || "",
    bidangProyek: p.bidangProyek || "",
    lampiran: namaBerkas(p.fileLampiran),
    tim: (p.tim || []).map((t: any) => ({
      namaTim: t.namaTim,
      anggota: t.anggota || [],
      statusKirim: t.statusKirim,
    })),
    tahapan: (p.tahapan || []).map((t: any) => ({
      judul: t.judul,
      status: t.status,
    })),
  });
}

export const GET = auditable(handleGET);
