import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Kelas from "@/models/Kelas";
import User from "@/models/User";
import { filterKelasGuru } from "@/lib/guruKelas";

async function handleGET() {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();

  const kelasList = await Kelas.find(filterKelasGuru(session.user.id))
    .populate("waliKelas", "name")
    .sort({
    createdAt: -1,
  });

  const data = await Promise.all(
    kelasList.map(async (k) => {
      const siswaList = await User.find({ role: "siswa", kelas: k._id }).select(
        "name username email createdAt"
      );
      const wali = k.waliKelas as any;
      return {
        _id: k._id.toString(),
        namaKelas: k.namaKelas,
        waliKelas: wali?.name ?? "-",
        isWali: wali?._id?.toString() === session.user.id,
        jumlahSiswa: siswaList.length,
        siswaList,
      };
    })
  );

  return NextResponse.json(data);
}

export const GET = auditable(handleGET);
