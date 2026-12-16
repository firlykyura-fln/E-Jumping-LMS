import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requirePetugas, unauthorized, notFound, validId } from "@/lib/petugas";
import User from "@/models/User";
import Kelas from "@/models/Kelas";
import Ujian from "@/models/Ujian";
import Assignment from "@/models/Assignment";
import Material from "@/models/Material";
import Proyek from "@/models/Proyek";
import { daftarProyek } from "@/lib/petugasData";

async function handleGET() {
  const session = await requirePetugas();
  if (!session) return unauthorized();

  await connectDB();

  const [totalSiswa, totalGuru] = await Promise.all([
    User.countDocuments({ role: "siswa" }),
    User.countDocuments({ role: "guru" }),
  ]);

  // ---- Kepala Sekolah ----
  if (session.user.jabatan === "Kepala Sekolah") {
    const [totalProyek, proyek] = await Promise.all([
      Proyek.countDocuments(),
      daftarProyek(),
    ]);
    return NextResponse.json({
      jenis: "kepsek",
      totalSiswa,
      totalGuru,
      totalProyek,
      proyekTerbaru: proyek.slice(0, 5),
    });
  }

  // ---- Kurikulum ----
  const totalKelas = await Kelas.countDocuments();
  const [ujian, tugas, materi, proyek, guruBaru]: any[] = await Promise.all([
    Ujian.find().sort({ createdAt: -1 }).limit(5).populate("guru", "name"),
    Assignment.find().sort({ createdAt: -1 }).limit(5).populate("guru", "name"),
    Material.find().sort({ createdAt: -1 }).limit(5).populate("guru", "name"),
    Proyek.find().sort({ createdAt: -1 }).limit(5).populate("guru", "name"),
    User.find({ role: "guru" }).sort({ createdAt: -1 }).limit(3).select("name createdAt"),
  ]);

  const aktivitas = [
    ...ujian.map((x: any) => ({
      id: x._id.toString(),
      teks: `Ujian "${x.judul}" dibuat oleh ${x.guru?.name || "guru"}`,
      waktu: x.createdAt,
    })),
    ...tugas.map((x: any) => ({
      id: x._id.toString(),
      teks: `Tugas "${x.judul}" dibuat oleh ${x.guru?.name || "guru"}`,
      waktu: x.createdAt,
    })),
    ...materi.map((x: any) => ({
      id: x._id.toString(),
      teks: `Materi "${x.judul}" diunggah oleh ${x.guru?.name || "guru"}`,
      waktu: x.createdAt,
    })),
    ...proyek.map((x: any) => ({
      id: x._id.toString(),
      teks: `Proyek "${x.judul}" dibuat oleh ${x.guru?.name || "guru"}`,
      waktu: x.createdAt,
    })),
    ...guruBaru.map((x: any) => ({
      id: x._id.toString(),
      teks: `Guru baru ditambahkan: ${x.name}`,
      waktu: x.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.waktu).getTime() - new Date(a.waktu).getTime())
    .slice(0, 6)
    .map((a) => ({ ...a, waktu: new Date(a.waktu).toISOString() }));

  return NextResponse.json({
    jenis: "kurikulum",
    totalSiswa,
    totalGuru,
    totalKelas,
    aktivitas,
  });
}

export const GET = auditable(handleGET);
