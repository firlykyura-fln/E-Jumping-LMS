import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/requireAdmin";
import Subject from "@/models/Subject";
import User from "@/models/User";
import Jadwal from "@/models/Jadwal";

async function handleGET() {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const list: any[] = await Subject.find().sort({ nama: 1 });

  const data = await Promise.all(
    list.map(async (s) => ({
      _id: s._id.toString(),
      nama: s.nama,
      kode: s.kode || "",
      deskripsi: s.deskripsi || "",
      jumlahGuru: await User.countDocuments({ role: "guru", mapel: s._id }),
      jumlahJadwal: await Jadwal.countDocuments({ subject: s._id }),
    }))
  );
  return NextResponse.json(data);
}

async function handlePOST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const nama = String(body.nama || "").trim();
  const kode = String(body.kode || "").trim().toUpperCase();
  const deskripsi = String(body.deskripsi || "").trim().slice(0, 300);

  if (!nama) return NextResponse.json({ message: "Nama mata pelajaran wajib diisi" }, { status: 400 });
  if (nama.length > 80) return NextResponse.json({ message: "Nama terlalu panjang (maks 80 karakter)" }, { status: 400 });

  await connectDB();
  const kembar = await Subject.findOne({
    $or: [
      { nama: new RegExp(`^${nama.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
      ...(kode ? [{ kode }] : []),
    ],
  });
  if (kembar) {
    return NextResponse.json({ message: "Nama atau kode mata pelajaran sudah ada" }, { status: 400 });
  }

  const subject = await Subject.create({ nama, kode, deskripsi });
  return NextResponse.json(subject, { status: 201 });
}

export const GET = auditable(handleGET);
export const POST = auditable(handlePOST);
