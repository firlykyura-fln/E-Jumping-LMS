import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Ujian from "@/models/Ujian";
import Soal from "@/models/Soal";
import { soalTerurut, rapikanUrutan, bersihkanSoal, sudahDikerjakan } from "@/lib/ujian";
import { isValidObjectId } from "mongoose";

async function handleGET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const ujian = await Ujian.findOne({ _id: params.id, guru: session.user.id });
  if (!ujian) return NextResponse.json({ message: "Ujian tidak ditemukan" }, { status: 404 });

  const soalList = await soalTerurut(params.id);
  const terkunci = await sudahDikerjakan(params.id);

  return NextResponse.json({ ujian, soalList, terkunci });
}

async function handlePOST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const ujian = await Ujian.findOne({ _id: params.id, guru: session.user.id });
  if (!ujian) return NextResponse.json({ message: "Ujian tidak ditemukan" }, { status: 404 });

  if (await sudahDikerjakan(params.id)) {
    return NextResponse.json(
      { message: "Ujian sudah dikerjakan siswa, soal tidak bisa ditambah lagi" },
      { status: 409 }
    );
  }

  const body = await req.json();
  const cek = bersihkanSoal(body);
  if ("error" in cek) return NextResponse.json({ message: cek.error }, { status: 400 });

  const jumlah = await Soal.countDocuments({ ujian: params.id });
  const soal = await Soal.create({ ujian: params.id, ...cek.data, urutan: jumlah });
  await rapikanUrutan(params.id);

  return NextResponse.json(soal, { status: 201 });
}

/**
 * Simpan SEMUA soal sekaligus. Body: { soalList: [{ _id?, tipe, pertanyaan, pilihan, jawabanBenar }] }
 * Soal yang tidak ada di daftar akan dihapus. Urutan otomatis: PG dulu, essay terakhir.
 */
async function handlePUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const ujian = await Ujian.findOne({ _id: params.id, guru: session.user.id });
  if (!ujian) return NextResponse.json({ message: "Ujian tidak ditemukan" }, { status: 404 });

  if (await sudahDikerjakan(params.id)) {
    return NextResponse.json(
      { message: "Ujian sudah dikerjakan siswa, soal tidak bisa diubah lagi" },
      { status: 409 }
    );
  }

  const body = await req.json();
  const input: any[] = Array.isArray(body?.soalList) ? body.soalList : [];
  if (input.length > 200) {
    return NextResponse.json({ message: "Maksimal 200 soal per ujian" }, { status: 400 });
  }

  // Validasi semua dulu sebelum menyimpan apa pun
  const bersih: { _id?: string; data: any }[] = [];
  for (let i = 0; i < input.length; i++) {
    const cek = bersihkanSoal(input[i]);
    if ("error" in cek) {
      return NextResponse.json({ message: `Soal ${i + 1}: ${cek.error}` }, { status: 400 });
    }
    const id = input[i]?._id;
    bersih.push({ _id: id && isValidObjectId(id) ? String(id) : undefined, data: cek.data });
  }

  const ada: any[] = await Soal.find({ ujian: params.id }).select("_id");
  const adaSet = new Set(ada.map((x) => x._id.toString()));
  const dipakai = new Set(bersih.filter((b) => b._id && adaSet.has(b._id)).map((b) => b._id as string));

  // Hapus soal yang dibuang dari daftar
  const hapus = ada.filter((x) => !dipakai.has(x._id.toString())).map((x) => x._id);
  if (hapus.length) await Soal.deleteMany({ _id: { $in: hapus }, ujian: params.id });

  // Urutan: PG dulu (sesuai urutan di layar), lalu essay
  const pg = bersih.filter((b) => b.data.tipe === "pg");
  const essay = bersih.filter((b) => b.data.tipe === "essay");
  const final = [...pg, ...essay];

  for (let i = 0; i < final.length; i++) {
    const b = final[i];
    if (b._id && adaSet.has(b._id)) {
      await Soal.updateOne({ _id: b._id, ujian: params.id }, { $set: { ...b.data, urutan: i } });
    } else {
      await Soal.create({ ujian: params.id, ...b.data, urutan: i });
    }
  }

  const soalList = await soalTerurut(params.id);
  return NextResponse.json({ ok: true, soalList });
}

export const GET = auditable(handleGET);
export const POST = auditable(handlePOST);
export const PUT = auditable(handlePUT);
