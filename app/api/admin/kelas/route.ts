import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/requireAdmin";
import Kelas from "@/models/Kelas";
import User from "@/models/User";
import { DEFAULT_KAPASITAS_KELAS, validasiKelas } from "@/lib/akademik";

async function handleGET() {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const kelasList = await Kelas.find().populate("waliKelas", "name").populate("guruPengajar", "name").sort({ createdAt: -1 });

  const data = await Promise.all(
    kelasList.map(async (k) => {
      const jumlahSiswa = await User.countDocuments({ role: "siswa", kelas: k._id });
      return {
        _id: k._id.toString(),
        namaKelas: k.namaKelas,
        tahunAjaran: k.tahunAjaran,
        kapasitas: k.kapasitas ?? DEFAULT_KAPASITAS_KELAS,
        waliKelas: k.waliKelas
          ? { _id: (k.waliKelas as any)._id.toString(), name: (k.waliKelas as any).name }
          : null,
        guruPengajar: ((k.guruPengajar as any[]) || []).map((g: any) => ({
          _id: g._id.toString(),
          name: g.name,
        })),
        jumlahSiswa,
      };
    })
  );

  return NextResponse.json(data);
}

async function handlePOST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  await connectDB();

  const hasil = await validasiKelas(body);
  if ("error" in hasil) return NextResponse.json({ message: hasil.error }, { status: 400 });

  const kelas = await Kelas.create(hasil.data);
  return NextResponse.json(kelas, { status: 201 });
}

export const GET = auditable(handleGET);
export const POST = auditable(handlePOST);
