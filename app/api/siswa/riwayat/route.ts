import { auditable } from "@/lib/audit";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireSiswaSession } from "@/lib/requireSiswa";
import { getSiswa, kelasIdOf, mapelOf, ensureFinalized } from "@/lib/siswa";
import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";
import Ujian from "@/models/Ujian";
import HasilUjian from "@/models/HasilUjian";

/**
 * Riwayat aktivitas siswa: tugas yang dikumpulkan serta kuis/ujian yang dikerjakan,
 * beserta status penilaiannya. Angka nilai TIDAK dikirim.
 */
async function handleGET() {
  const session = await requireSiswaSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const siswa = await getSiswa(session.user.id);
  const kelasId = kelasIdOf(siswa);
  if (!kelasId) return NextResponse.json([]);

  const [submissions, hasilList]: any[] = await Promise.all([
    Submission.find({ siswa: session.user.id }),
    HasilUjian.find({ siswa: session.user.id }),
  ]);

  const [tugasList, ujianList]: any[] = await Promise.all([
    Assignment.find({ _id: { $in: submissions.map((s: any) => s.assignment) } })
      .populate("subject", "nama")
      .populate("guru", "mataPelajaran"),
    Ujian.find({ _id: { $in: hasilList.map((h: any) => h.ujian) } })
      .populate("subject", "nama")
      .populate("guru", "mataPelajaran"),
  ]);

  const tugasMap = new Map<string, any>(tugasList.map((t: any) => [t._id.toString(), t]));
  const ujianMap = new Map<string, any>(ujianList.map((u: any) => [u._id.toString(), u]));

  type Item = {
    id: string;
    jenis: "Tugas" | "Kuis" | "Ujian";
    judul: string;
    mapel: string;
    waktu: string;
    status: "Sedang Dikerjakan" | "Sudah Dikumpulkan" | "Menunggu Penilaian" | "Sudah Dinilai";
  };
  const items: Item[] = [];

  for (const s of submissions) {
    const t = tugasMap.get(s.assignment.toString());
    if (!t) continue;
    const dinilai = typeof s.nilai === "number";
    items.push({
      id: `t-${s._id}`,
      jenis: "Tugas",
      judul: t.judul,
      mapel: mapelOf(t),
      waktu: new Date(dinilai ? s.updatedAt : s.submittedAt || s.createdAt).toISOString(),
      status: dinilai ? "Sudah Dinilai" : "Sudah Dikumpulkan",
    });
  }

  for (const h of hasilList) {
    const u = ujianMap.get(h.ujian.toString());
    if (!u) continue;
    await ensureFinalized(h, u); // selesaikan otomatis jika waktu habis
    const selesai = h.status === "Selesai";
    items.push({
      id: `u-${h._id}`,
      jenis: u.tipeUjian === "Kuis" ? "Kuis" : "Ujian",
      judul: u.judul,
      mapel: mapelOf(u),
      waktu: new Date(selesai ? h.selesaiAt || h.updatedAt : h.mulaiAt).toISOString(),
      status: !selesai ? "Sedang Dikerjakan" : h.perluKoreksi ? "Menunggu Penilaian" : "Sudah Dinilai",
    });
  }

  items.sort((a, b) => new Date(b.waktu).getTime() - new Date(a.waktu).getTime());
  return NextResponse.json(items.slice(0, 200));
}

export const GET = auditable(handleGET);
