import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import Laporan from "@/models/Laporan";
import { bacaBerkas } from "@/lib/berkas";
import { catatLog, infoKlien } from "@/lib/auditCore";

export const runtime = "nodejs";

async function handleGET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await requirePetugas(["Kepala Sekolah"]);
  if (!session) return unauthorized();
  if (!validId(params.id)) return notFound();

  await connectDB();
  const doc: any = await Laporan.findById(params.id);
  if (!doc) return notFound("Laporan tidak ditemukan");

  try {
    // Laporan lama (sebelum pindah ke database) masih dibaca dari disk lokal.
    // path.basename mencegah akses ke luar folder laporan.
    const data =
      (await bacaBerkas("laporan", doc.fileName)) ??
      (await readFile(path.join(process.cwd(), "storage", "laporan", path.basename(doc.fileName))));
    await catatLog({
      aktorId: session.user.id,
      aktorNama: session.user.name || session.user.username,
      aktorUsername: session.user.username,
      aktorRole: session.user.role,
      aktorJabatan: session.user.jabatan,
      aksi: "Mengunduh laporan",
      kategori: "laporan",
      entitas: "laporan",
      target: doc.nama,
      metode: "GET",
      path: `/api/petugas/laporan/${params.id}/download`,
      ...infoKlien(_req.headers),
    });
    return new NextResponse(data as unknown as BodyInit, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${doc.nama.replace(/[^a-zA-Z0-9._-]/g, "_")}"`,
      },
    });
  } catch {
    return notFound("Berkas laporan sudah tidak ada di server");
  }
}

export const GET = auditable(handleGET);
