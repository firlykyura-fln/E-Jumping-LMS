import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireSiswaSession } from "@/lib/requireSiswa";
import { getSiswa, kelasIdOf } from "@/lib/siswa";
import { statusProyekSiswa } from "@/lib/siswaProyek";
import Proyek from "@/models/Proyek";

async function handleGET() {
  const session = await requireSiswaSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const siswa = await getSiswa(session.user.id);
  const kelasId = kelasIdOf(siswa);
  if (!kelasId) return NextResponse.json([]);

  const list: any[] = await Proyek.find({ kelas: kelasId })
    .populate("kelas", "namaKelas")
    .sort({ createdAt: -1 });

  return NextResponse.json(
    list.map((p) => ({
      _id: p._id.toString(),
      judul: p.judul,
      kelas: p.kelas?.namaKelas || "-",
      deadline: p.deadline || null,
      status: statusProyekSiswa(p),
    }))
  );
}

export const GET = auditable(handleGET);
