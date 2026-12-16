import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireSiswaSession } from "@/lib/requireSiswa";
import { findHasil, ensureFinalized } from "@/lib/siswa";
import Ujian from "@/models/Ujian";
import Soal from "@/models/Soal";
import HasilUjian from "@/models/HasilUjian";

/** Simpan satu jawaban / tanda ragu-ragu. Body: { soalId, jawaban?, ragu? } */
async function handlePUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireSiswaSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { soalId, jawaban, ragu } = await req.json();
  if (!soalId) return NextResponse.json({ message: "soalId wajib diisi" }, { status: 400 });

  await connectDB();
  const ujian: any = await Ujian.findById(params.id);
  const hasil: any = await findHasil(params.id, session.user.id);
  if (!ujian || !hasil) {
    return NextResponse.json({ message: "Ujian belum dimulai" }, { status: 404 });
  }

  await ensureFinalized(hasil, ujian);
  if (hasil.status === "Selesai") {
    return NextResponse.json({ message: "Waktu ujian sudah habis", expired: true }, { status: 409 });
  }

  const soal: any = await Soal.findOne({ _id: soalId, ujian: params.id });
  if (!soal) return NextResponse.json({ message: "Soal tidak ditemukan" }, { status: 404 });

  if (soal.tipe === "essay") {
    if (typeof jawaban === "string" && jawaban.length > 5000) {
      return NextResponse.json({ message: "Jawaban terlalu panjang (maks 5000 karakter)" }, { status: 400 });
    }
  } else if (typeof jawaban === "string" && jawaban !== "" && !soal.pilihan.some((p: any) => p.label === jawaban)) {
    return NextResponse.json({ message: "Pilihan tidak valid" }, { status: 400 });
  }

  const set: Record<string, any> = {};
  if (typeof jawaban === "string") set["jawaban.$.jawaban"] = jawaban;
  if (typeof ragu === "boolean") set["jawaban.$.ragu"] = ragu;

  const res = await HasilUjian.updateOne(
    { _id: hasil._id, "jawaban.soal": soal._id },
    { $set: set }
  );
  if (res.matchedCount === 0) {
    await HasilUjian.updateOne(
      { _id: hasil._id },
      {
        $push: {
          jawaban: {
            soal: soal._id,
            jawaban: typeof jawaban === "string" ? jawaban : "",
            ragu: typeof ragu === "boolean" ? ragu : false,
          },
        },
      }
    );
  }

  return NextResponse.json({ ok: true });
}

export const PUT = auditable(handlePUT);
