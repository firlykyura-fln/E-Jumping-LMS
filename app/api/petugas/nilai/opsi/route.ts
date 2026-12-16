import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import Kelas from "@/models/Kelas";
import User from "@/models/User";
import Subject from "@/models/Subject";

async function handleGET() {
  const session = await requirePetugas(["Kurikulum", "Kepala Sekolah"]);
  if (!session) return unauthorized();
  await connectDB();

  const [kelas, guru, subject]: any[] = await Promise.all([
    Kelas.find().select("namaKelas").sort({ namaKelas: 1 }),
    User.find({ role: "guru" }).select("mataPelajaran"),
    Subject.find().select("nama"),
  ]);

  // mataPelajaran guru berisi teks gabungan ("Bahasa Inggris, Matematika"), jadi dipecah
  // per mapel supaya tidak muncul sebagai pilihan tersendiri. Duplikat dibuang tanpa
  // membedakan huruf besar/kecil.
  const unik = new Map<string, string>();
  [
    ...subject.map((s: any) => s.nama || ""),
    ...guru.flatMap((g: any) => (g.mataPelajaran || "").split(/[,;]/)),
  ]
    .map((n: string) => n.trim())
    .filter(Boolean)
    .forEach((n) => {
      if (!unik.has(n.toLowerCase())) unik.set(n.toLowerCase(), n);
    });
  const mapel = Array.from(unik.values()).sort((a, b) => a.localeCompare(b, "id"));

  return NextResponse.json({
    kelas: kelas.map((k: any) => ({ _id: k._id.toString(), namaKelas: k.namaKelas })),
    mapel,
  });
}

export const GET = auditable(handleGET);
