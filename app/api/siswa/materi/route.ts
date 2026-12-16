import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireSiswaSession } from "@/lib/requireSiswa";
import { getSiswa, kelasIdOf, mapelOf, fileMeta } from "@/lib/siswa";
import Material from "@/models/Material";

async function handleGET() {
  const session = await requireSiswaSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const siswa = await getSiswa(session.user.id);
  const kelasId = kelasIdOf(siswa);

  // Materi untuk kelas siswa, atau materi umum (tanpa kelas)
  const materiList: any[] = await Material.find({
    $or: [{ kelas: kelasId }, { kelas: null }],
  })
    .populate("kelas", "namaKelas")
    .populate("subject", "nama")
    .populate("guru", "mataPelajaran")
    .sort({ createdAt: -1 });

  const data = await Promise.all(
    materiList.map(async (m) => {
      const meta = await fileMeta(m.fileUrl);
      return {
        _id: m._id.toString(),
        judul: m.judul,
        mapel: mapelOf(m),
        kelas: m.kelas?.namaKelas || "Semua Kelas",
        konten: m.konten || "",
        fileUrl: m.fileUrl || "",
        ext: meta.ext,
        sizeLabel: meta.sizeLabel,
      };
    })
  );

  return NextResponse.json(data);
}

export const GET = auditable(handleGET);
