import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import { daftarGuruDenganKelas } from "@/lib/petugasData";

async function handleGET() {
  const session = await requirePetugas();
  if (!session) return unauthorized();
  await connectDB();
  return NextResponse.json(await daftarGuruDenganKelas());
}

export const GET = auditable(handleGET);
