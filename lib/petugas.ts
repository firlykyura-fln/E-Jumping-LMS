import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { authOptions } from "@/lib/authOptions";

export type Jabatan = "Kurikulum" | "Kepala Sekolah";

/**
 * Pastikan yang login adalah petugas. Bila `allowed` diisi, jabatannya juga
 * harus termasuk di dalamnya (Kurikulum dan Kepala Sekolah punya hak akses berbeda).
 */
export async function requirePetugas(allowed?: Jabatan[]) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "petugas") return null;
  const jabatan = session.user.jabatan as Jabatan | undefined;
  if (!jabatan) return null;
  if (allowed && !allowed.includes(jabatan)) return null;
  return session;
}

export function unauthorized() {
  return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
}

export function notFound(message = "Data tidak ditemukan") {
  return NextResponse.json({ message }, { status: 404 });
}

export const validId = (id: string) => isValidObjectId(id);
