import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/requireAdmin";
import User from "@/models/User";
import Subject from "@/models/Subject";
import {
  DEFAULT_MAX_KELAS,
  MAX_KELAS_LIMIT,
  angkaDalamRentang,
  bacaMapel,
  jumlahKelasGuru,
  namaMapelGabungan,
} from "@/lib/akademik";

async function handleGET() {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  // Pastikan model Subject terdaftar sebelum populate
  void Subject;
  const guruList: any[] = await User.find({ role: "guru" })
    .select("-password")
    .sort({ createdAt: -1 })
    .populate("mapel", "nama kode")
    .lean();

  // Lengkapi data yang dibutuhkan halaman Kelola Guru & Jadwal:
  // mapel (objek nama), jumlah kelas yang diajar, dan batas kelas.
  const hasil = await Promise.all(
    guruList.map(async (g) => ({
      ...g,
      _id: g._id.toString(),
      mapel: (g.mapel || []).map((m: any) => ({ _id: m._id.toString(), nama: m.nama, kode: m.kode || "" })),
      maxKelas: g.maxKelas ?? DEFAULT_MAX_KELAS,
      jumlahKelas: await jumlahKelasGuru(g._id.toString()),
    }))
  );

  return NextResponse.json(hasil);
}

async function handlePOST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { name, username, password, email } = body;

  if (!name || !username || !password) {
    return NextResponse.json(
      { message: "Nama, username, dan password wajib diisi" },
      { status: 400 }
    );
  }

  await connectDB();

  const mapel = await bacaMapel(body.mapel);
  if ("error" in mapel) return NextResponse.json({ message: mapel.error }, { status: 400 });
  const maxKelas =
    body.maxKelas === undefined || body.maxKelas === ""
      ? DEFAULT_MAX_KELAS
      : angkaDalamRentang(body.maxKelas, 1, MAX_KELAS_LIMIT);
  if (maxKelas === null) {
    return NextResponse.json(
      { message: `Batas kelas harus angka 1–${MAX_KELAS_LIMIT}` },
      { status: 400 }
    );
  }

  const existing = await User.findOne({ username });
  if (existing) {
    return NextResponse.json({ message: "Username sudah digunakan" }, { status: 400 });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const guru = await User.create({
    name,
    username,
    password: hashedPassword,
    email,
    role: "guru",
    mapel: mapel.ids,
    mataPelajaran: await namaMapelGabungan(mapel.ids),
    maxKelas,
  });

  return NextResponse.json(guru, { status: 201 });
}

export const GET = auditable(handleGET);
export const POST = auditable(handlePOST);
