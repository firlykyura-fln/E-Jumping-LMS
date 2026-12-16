import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/requireAdmin";
import User from "@/models/User";
import Kelas from "@/models/Kelas";
import Jadwal from "@/models/Jadwal";
import {
  DEFAULT_MAX_KELAS,
  MAX_KELAS_LIMIT,
  angkaDalamRentang,
  bacaMapel,
  idValid,
  jumlahKelasGuru,
  namaMapelGabungan,
} from "@/lib/akademik";

async function handleGET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const guru = await User.findOne({ _id: params.id, role: "guru" });
  if (!guru) return NextResponse.json({ message: "Guru tidak ditemukan" }, { status: 404 });

  // `mapel` tetap berupa array id (dipakai MapelPicker); tambahkan jumlah kelas yang diajar
  return NextResponse.json({
    ...guru.toJSON(),
    maxKelas: guru.maxKelas ?? DEFAULT_MAX_KELAS,
    jumlahKelas: await jumlahKelasGuru(params.id),
  });
}

async function handlePUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { name, username, password, email } = body;

  if (!idValid(params.id)) return NextResponse.json({ message: "Guru tidak ditemukan" }, { status: 404 });
  if (!name || !username) {
    return NextResponse.json({ message: "Nama dan username wajib diisi" }, { status: 400 });
  }

  await connectDB();

  const mapel = await bacaMapel(body.mapel);
  if ("error" in mapel) return NextResponse.json({ message: mapel.error }, { status: 400 });

  const maxKelas = angkaDalamRentang(body.maxKelas ?? DEFAULT_MAX_KELAS, 1, MAX_KELAS_LIMIT);
  if (maxKelas === null) {
    return NextResponse.json(
      { message: `Batas kelas harus angka 1–${MAX_KELAS_LIMIT}` },
      { status: 400 }
    );
  }
  // Batas baru tidak boleh lebih kecil dari jumlah kelas yang sudah diajar
  const sudahMengajar = await jumlahKelasGuru(params.id);
  if (maxKelas < sudahMengajar) {
    return NextResponse.json(
      { message: `Guru ini sudah mengajar ${sudahMengajar} kelas, batas tidak boleh di bawah itu` },
      { status: 400 }
    );
  }

  // Mapel yang dilepas tidak boleh masih terpakai di jadwal
  const jadwalGuru: any[] = await Jadwal.find({ guru: params.id }).populate("subject", "nama");
  const terpakai = jadwalGuru.find((j) => !mapel.ids.includes(j.subject?._id?.toString()));
  if (terpakai) {
    return NextResponse.json(
      { message: `Mapel ${terpakai.subject?.nama} masih ada di jadwal guru ini. Hapus jadwalnya dulu.` },
      { status: 400 }
    );
  }

  const dipakai = await User.findOne({ username: String(username).trim(), _id: { $ne: params.id } });
  if (dipakai) return NextResponse.json({ message: "Username sudah digunakan" }, { status: 400 });

  const updateData: Record<string, unknown> = {
    name,
    username,
    email,
    mapel: mapel.ids,
    mataPelajaran: await namaMapelGabungan(mapel.ids),
    maxKelas,
  };

  if (password) {
    updateData.password = await bcrypt.hash(password, 10);
  }

  const updated = await User.findOneAndUpdate(
    { _id: params.id, role: "guru" },
    updateData,
    { new: true }
  );

  if (!updated) return NextResponse.json({ message: "Guru tidak ditemukan" }, { status: 404 });

  return NextResponse.json(updated);
}

async function handleDELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  await User.findOneAndDelete({ _id: params.id, role: "guru" });

  return NextResponse.json({ message: "Guru berhasil dihapus" });
}

export const GET = auditable(handleGET);
export const PUT = auditable(handlePUT);
export const DELETE = auditable(handleDELETE);
