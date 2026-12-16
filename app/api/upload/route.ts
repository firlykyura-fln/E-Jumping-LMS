import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { simpanBerkas } from "@/lib/berkas";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from "@/lib/batasFile";

export const runtime = "nodejs";

function sanitizeFileName(name: string) {
  return name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
}

async function handlePOST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ message: "File tidak ditemukan" }, { status: 400 });
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { message: `Ukuran file maksimal ${MAX_UPLOAD_MB} MB` },
      { status: 400 }
    );
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // Disimpan di database (GridFS), disajikan lewat /api/files (wajib login)
  const uniqueName = `${Date.now()}-${sanitizeFileName(file.name)}`;
  await simpanBerkas("uploads", uniqueName, buffer);

  return NextResponse.json({
    url: `/api/files/${uniqueName}`,
    name: file.name,
  });
}

export const POST = auditable(handlePOST);
