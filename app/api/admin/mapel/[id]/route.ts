import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/requireAdmin";
import Subject from "@/models/Subject";
import User from "@/models/User";
import Jadwal from "@/models/Jadwal";
import { idValid, namaMapelGabungan } from "@/lib/akademik";

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function handlePUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (!idValid(params.id)) return NextResponse.json({ message: "Mapel tidak ditemukan" }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const nama = String(body.nama || "").trim();
  const kode = String(body.kode || "").trim().toUpperCase();
  const deskripsi = String(body.deskripsi || "").trim().slice(0, 300);
  if (!nama) return NextResponse.json({ message: "Nama mata pelajaran wajib diisi" }, { status: 400 });
  if (nama.length > 80) return NextResponse.json({ message: "Nama terlalu panjang (maks 80 karakter)" }, { status: 400 });

  await connectDB();
  const kembar = await Subject.findOne({
    _id: { $ne: params.id },
    $or: [{ nama: new RegExp(`^${esc(nama)}$`, "i") }, ...(kode ? [{ kode }] : [])],
  });
  if (kembar) return NextResponse.json({ message: "Nama atau kode mata pelajaran sudah ada" }, { status: 400 });

  const updated = await Subject.findByIdAndUpdate(params.id, { nama, kode, deskripsi }, { new: true });
  if (!updated) return NextResponse.json({ message: "Mapel tidak ditemukan" }, { status: 404 });

  // Nama berubah -> perbarui teks gabungan di profil guru yang mengampunya
  const gurus: any[] = await User.find({ role: "guru", mapel: params.id }).select("mapel");
  for (const g of gurus) {
    const teks = await namaMapelGabungan((g.mapel || []).map((m: any) => m.toString()));
    await User.updateOne({ _id: g._id }, { mataPelajaran: teks });
  }

  return NextResponse.json(updated);
}

async function handleDELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (!idValid(params.id)) return NextResponse.json({ message: "Mapel tidak ditemukan" }, { status: 404 });

  await connectDB();
  const [dipakaiJadwal, dipakaiGuru] = await Promise.all([
    Jadwal.countDocuments({ subject: params.id }),
    User.countDocuments({ role: "guru", mapel: params.id }),
  ]);
  if (dipakaiJadwal > 0 || dipakaiGuru > 0) {
    return NextResponse.json(
      {
        message: `Mapel masih dipakai (${dipakaiGuru} guru, ${dipakaiJadwal} jadwal). Lepaskan dulu sebelum menghapus.`,
      },
      { status: 400 }
    );
  }
  await Subject.findByIdAndDelete(params.id);
  return NextResponse.json({ message: "Mata pelajaran berhasil dihapus" });
}

export const PUT = auditable(handlePUT);
export const DELETE = auditable(handleDELETE);
