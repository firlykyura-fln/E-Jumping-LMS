import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireSiswaSession } from "@/lib/requireSiswa";
import { getSiswa, kelasIdOf, mapelOf } from "@/lib/siswa";
import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";
import Ujian from "@/models/Ujian";
import HasilUjian from "@/models/HasilUjian";
import Proyek from "@/models/Proyek";

async function handleGET() {
  const session = await requireSiswaSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const siswa = await getSiswa(session.user.id);
  const kelasId = kelasIdOf(siswa);
  const siswaId = session.user.id;
  const now = new Date();

  if (!kelasId) {
    return NextResponse.json({
      tugasTertunda: 0,
      proyekAktif: 0,
      ujianMendatang: 0,
      sudahDikerjakan: 0,
      aktivitas: [],
      belumPunyaKelas: true,
    });
  }

  const [tugasList, ujianList, proyekAktif]: any[] = await Promise.all([
    Assignment.find({ kelas: kelasId })
      .populate("subject", "nama")
      .populate("guru", "mataPelajaran"),
    Ujian.find({ kelas: kelasId, status: "Aktif" })
      .populate("subject", "nama")
      .populate("guru", "mataPelajaran"),
    Proyek.countDocuments({ kelas: kelasId, status: { $ne: "Selesai" } }),
  ]);

  const [submissions, hasilList]: any[] = await Promise.all([
    Submission.find({ siswa: siswaId, assignment: { $in: tugasList.map((t: any) => t._id) } }),
    HasilUjian.find({ siswa: siswaId, ujian: { $in: ujianList.map((u: any) => u._id) } }),
  ]);

  const submMap = new Map<string, any>();
  submissions.forEach((s: any) => submMap.set(s.assignment.toString(), s));
  const hasilMap = new Map<string, any>();
  hasilList.forEach((h: any) => hasilMap.set(h.ujian.toString(), h));

  const tugasBelum = tugasList.filter(
    (t: any) => !submMap.has(t._id.toString()) && (!t.deadline || new Date(t.deadline) >= now)
  );

  const ujianBelum = ujianList.filter((u: any) => {
    const h = hasilMap.get(u._id.toString());
    if (h?.status === "Selesai") return false;
    return !u.tanggalSelesai || new Date(u.tanggalSelesai) > now;
  });

  // Jumlah tugas yang sudah dikumpulkan + kuis/ujian yang sudah diselesaikan
  const ujianSelesai = await HasilUjian.countDocuments({ siswa: siswaId, status: "Selesai" });
  const sudahDikerjakan = submissions.length + ujianSelesai;

  const aktivitas: { nama: string; waktu: string; status: string }[] = [];

  ujianBelum.forEach((u: any) => {
    const mulai = u.tanggalMulai ? new Date(u.tanggalMulai) : u.createdAt;
    const segera = mulai > now && mulai.getTime() - now.getTime() < 48 * 3600 * 1000;
    aktivitas.push({
      nama: `${u.tipeUjian === "Kuis" ? "Kuis" : "Ujian"} ${u.judul} (${mapelOf(u)})`,
      waktu: new Date(mulai).toISOString(),
      status: segera ? "SEGERA" : "TERSEDIA",
    });
  });

  tugasBelum.forEach((t: any) => {
    aktivitas.push({
      nama: `Tugas ${t.judul}${t.deadline ? " - deadline segera" : ""}`,
      waktu: new Date(t.deadline || t.createdAt).toISOString(),
      status: "DEADLINE",
    });
  });

  submissions
    .filter((s: any) => typeof s.nilai === "number")
    .forEach((s: any) => {
      const t = tugasList.find((x: any) => x._id.toString() === s.assignment.toString());
      aktivitas.push({
        nama: `Tugas ${t?.judul ?? ""} sudah dinilai`,
        waktu: new Date(s.updatedAt).toISOString(),
        status: "DINILAI",
      });
    });

  aktivitas.sort(
    (a, b) =>
      Math.abs(new Date(a.waktu).getTime() - now.getTime()) -
      Math.abs(new Date(b.waktu).getTime() - now.getTime())
  );

  return NextResponse.json({
    tugasTertunda: tugasBelum.length,
    proyekAktif,
    ujianMendatang: ujianBelum.length,
    sudahDikerjakan,
    aktivitas: aktivitas.slice(0, 6),
  });
}

export const GET = auditable(handleGET);
