import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { readFile } from "fs/promises";
import path from "path";
import { authOptions } from "@/lib/authOptions";
import { connectDB } from "@/lib/mongodb";
import Submission from "@/models/Submission";
import { bacaBerkas } from "@/lib/berkas";

export const runtime = "nodejs";

const TIPE: Record<string, string> = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".txt": "text/plain; charset=utf-8",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".zip": "application/zip",
};
// Hanya jenis ini yang dibuka langsung di browser; sisanya diunduh.
const INLINE = new Set([".pdf", ".png", ".jpg", ".jpeg", ".gif", ".webp", ".txt"]);

/**
 * Menyajikan file lampiran/unggahan. Wajib login (semua role).
 * File disimpan di MongoDB (GridFS). File lama di storage/uploads atau public/uploads
 * pada komputer lokal tetap ditemukan.
 * Siswa tidak boleh membuka file pengumpulan tugas milik siswa lain.
 */
export async function GET(_req: NextRequest, { params }: { params: { name: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const nama = path.basename(decodeURIComponent(params.name)); // cegah path traversal
  if (!nama || nama.startsWith(".")) {
    return NextResponse.json({ message: "File tidak ditemukan" }, { status: 404 });
  }

  if (session.user.role === "siswa") {
    await connectDB();
    const milikOrangLain = await Submission.exists({
      fileUrl: { $in: [`/api/files/${nama}`, `/uploads/${nama}`] },
      siswa: { $ne: session.user.id },
    });
    if (milikOrangLain) {
      return NextResponse.json({ message: "Tidak diizinkan" }, { status: 403 });
    }
  }

  let isi: Buffer | null = await bacaBerkas("uploads", nama);
  for (const dir of isi ? [] : [
    path.join(process.cwd(), "storage", "uploads"),
    path.join(process.cwd(), "public", "uploads"), // file lama
  ]) {
    try {
      isi = await readFile(path.join(dir, nama));
      break;
    } catch {
      /* coba lokasi berikutnya */
    }
  }
  if (!isi) return NextResponse.json({ message: "File tidak ditemukan" }, { status: 404 });

  const ext = path.extname(nama).toLowerCase();
  const tampil = nama.replace(/^\d{10,}-/, "");
  const disposisi = INLINE.has(ext) ? "inline" : "attachment";

  return new NextResponse(isi as unknown as BodyInit, {
    headers: {
      "Content-Type": TIPE[ext] || "application/octet-stream",
      "Content-Disposition": `${disposisi}; filename="${tampil.replace(/"/g, "")}"`,
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
