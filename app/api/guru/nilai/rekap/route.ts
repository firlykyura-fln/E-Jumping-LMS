import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { requireGuruSession } from "@/lib/requireGuru";
import Kelas from "@/models/Kelas";
import User from "@/models/User";
import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";
import { filterKelasGuru } from "@/lib/guruKelas";
import { filterPeriode } from "@/lib/semester";

/** GET /api/guru/nilai/rekap?kelas=<id>&mapel=<id>  &periode=2026-1 (filter opsional) */
async function handleGET(req: NextRequest) {
  const session = await requireGuruSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();

  const sp = new URL(req.url).searchParams;
  const kelasQ = sp.get("kelas");
  const mapelQ = sp.get("mapel");
  const kelasValid = !!kelasQ && isValidObjectId(kelasQ);
  const mapelValid = !!mapelQ && isValidObjectId(mapelQ);

  // Kelas yang boleh diakses guru; bila dipilih satu kelas, persempit ke kelas itu saja.
  const kelasFilter: any = kelasValid
    ? { $and: [filterKelasGuru(session.user.id), { _id: kelasQ }] }
    : filterKelasGuru(session.user.id);
  const kelasIds = (await Kelas.find(kelasFilter).select("_id")).map((k) => k._id);

  const siswaList = await User.find({ role: "siswa", kelas: { $in: kelasIds } }).select(
    "name kelas"
  );

  const tugasFilter: Record<string, any> = { guru: session.user.id, kelas: { $in: kelasIds } };
  if (mapelValid) tugasFilter.subject = mapelQ;
  Object.assign(tugasFilter, filterPeriode("deadline", sp.get("periode")));
  const tugasList = await Assignment.find(tugasFilter).select("_id kelas");
  const tugasIds = tugasList.map((t) => t._id);

  const submissions = await Submission.find({ assignment: { $in: tugasIds } });

  const data = siswaList.map((s) => {
    // Tugas yang wajib dikerjakan siswa ini = tugas untuk kelasnya sendiri.
    const wajib = new Set(
      tugasList
        .filter((t) => t.kelas.toString() === s.kelas?.toString())
        .map((t) => t._id.toString())
    );
    const nilaiSiswa = submissions
      .filter((sub) => sub.siswa.toString() === s._id.toString() && wajib.has(sub.assignment.toString()))
      .map((sub) => sub.nilai)
      .filter((n): n is number => typeof n === "number");

    const rataTugas =
      nilaiSiswa.length > 0
        ? Math.round((nilaiSiswa.reduce((a, b) => a + b, 0) / nilaiSiswa.length) * 10) / 10
        : null;

    const lengkap = wajib.size > 0 && nilaiSiswa.length >= wajib.size;

    return {
      _id: s._id.toString(),
      nama: s.name,
      nilaiTugas: rataTugas,
      nilaiUjian: null,
      status: lengkap ? (rataTugas !== null && rataTugas >= 75 ? "Lulus" : "Perlu Perhatian") : "Belum Lengkap",
    };
  });

  const nilaiValid = data
    .map((d) => d.nilaiTugas)
    .filter((n): n is number => typeof n === "number");
  const rataRata =
    nilaiValid.length > 0
      ? Math.round((nilaiValid.reduce((a, b) => a + b, 0) / nilaiValid.length) * 10) / 10
      : 0;

  return NextResponse.json({
    siswa: data,
    totalDinilai: data.filter((d) => d.nilaiTugas !== null).length,
    lengkap: data.filter((d) => d.status === "Lulus").length,
    perluPerhatian: data.filter((d) => d.status !== "Lulus").length,
    rataRata,
  });
}

export const GET = auditable(handleGET);
