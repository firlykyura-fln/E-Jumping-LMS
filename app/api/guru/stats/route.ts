import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import User from "@/models/User";
import Kelas from "@/models/Kelas";
import Ujian from "@/models/Ujian";
import Assignment from "@/models/Assignment";
import Proyek from "@/models/Proyek";
import { filterKelasGuru } from "@/lib/guruKelas";

async function handleGET() {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();

  const guruId = session.user.id;
  const kelasIds = (await Kelas.find(filterKelasGuru(guruId)).select("_id")).map(
    (k) => k._id
  );

  const [totalSiswa, ujianAktif, tugasAktif, proyekAktif] = await Promise.all([
    User.countDocuments({ role: "siswa", kelas: { $in: kelasIds } }),
    Ujian.countDocuments({ guru: guruId, status: "Aktif" }),
    Assignment.countDocuments({ guru: guruId }),
    Proyek.countDocuments({ guru: guruId, status: { $ne: "Selesai" } }),
  ]);

  const [ujianList, tugasList, proyekList] = await Promise.all([
    Ujian.find({ guru: guruId }).populate("kelas", "namaKelas").sort({ createdAt: -1 }).limit(5),
    Assignment.find({ guru: guruId }).populate("kelas", "namaKelas").sort({ createdAt: -1 }).limit(5),
    Proyek.find({ guru: guruId }).populate("kelas", "namaKelas").sort({ createdAt: -1 }).limit(5),
  ]);

  const aktivitas = [
    ...ujianList.map((u) => ({
      nama: `${u.judul} (${(u.kelas as any)?.namaKelas ?? "-"})`,
      waktu: u.createdAt,
      status: u.status,
    })),
    ...tugasList.map((t) => ({
      nama: `${t.judul} (${(t.kelas as any)?.namaKelas ?? "-"})`,
      waktu: t.createdAt,
      status: "Normal",
    })),
    ...proyekList.map((p) => ({
      nama: `${p.judul} (${(p.kelas as any)?.namaKelas ?? "-"})`,
      waktu: p.createdAt,
      status: p.status,
    })),
  ]
    .sort((a, b) => new Date(b.waktu).getTime() - new Date(a.waktu).getTime())
    .slice(0, 6);

  return NextResponse.json({
    totalSiswa,
    ujianAktif,
    tugasAktif,
    proyekAktif,
    aktivitas,
  });
}

export const GET = auditable(handleGET);
