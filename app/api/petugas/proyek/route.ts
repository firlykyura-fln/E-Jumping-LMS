import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import "@/models/Kelas";
import User from "@/models/User";
import { daftarProyek } from "@/lib/petugasData";

async function handleGET() {
  const session = await requirePetugas();
  if (!session) return unauthorized();
  await connectDB();
  void User;
  return NextResponse.json(await daftarProyek());
}

export const GET = auditable(handleGET);
