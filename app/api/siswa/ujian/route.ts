import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireSiswaSession } from "@/lib/requireSiswa";
import { getSiswa, kelasIdOf, mapelOf, ensureFinalized } from "@/lib/siswa";
import Ujian from "@/models/Ujian";
import HasilUjian from "@/models/HasilUjian";
import { filterKategori, parseKategori } from "@/lib/ujian";

/** GET /api/siswa/ujian?kategori=ujian|kuis  (default: ujian) */
async function handleGET(req: NextRequest) {
  const session = await requireSiswaSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const kategori = parseKategori(new URL(req.url).searchParams.get("kategori"));

  await connectDB();
  const siswa = await getSiswa(session.user.id);
  const kelasId = kelasIdOf(siswa);
  if (!kelasId) return NextResponse.json([]);

  const ujianList: any[] = await Ujian.find({ kelas: kelasId, status: { $ne: "Draft" }, ...filterKategori(kategori) })
    .populate("subject", "nama")
    .populate("guru", "mataPelajaran")
    .sort({ tanggalMulai: -1, createdAt: -1 });

  const hasilList: any[] = await HasilUjian.find({
    siswa: session.user.id,
    ujian: { $in: ujianList.map((u) => u._id) },
  });
  const hasilMap = new Map<string, any>();
  for (const h of hasilList) {
    const u = ujianList.find((x) => x._id.toString() === h.ujian.toString());
    if (u) await ensureFinalized(h, u); // selesaikan otomatis jika waktu habis
    hasilMap.set(h.ujian.toString(), h);
  }

  const now = new Date();
  const data = ujianList.map((u) => {
    const h = hasilMap.get(u._id.toString());
    let statusSiswa: "Aktif" | "Belum Mulai" | "Sudah Selesai" | "Berakhir";
    let sedangBerjalan = false;

    if (h?.status === "Selesai") {
      statusSiswa = "Sudah Selesai";
    } else if (h?.status === "Berlangsung") {
      statusSiswa = "Aktif";
      sedangBerjalan = true;
    } else if (u.status === "Selesai") {
      statusSiswa = "Berakhir";
    } else if (u.tanggalMulai && new Date(u.tanggalMulai) > now) {
      statusSiswa = "Belum Mulai";
    } else if (u.tanggalSelesai && new Date(u.tanggalSelesai) < now) {
      statusSiswa = "Berakhir";
    } else {
      statusSiswa = "Aktif";
    }

    return {
      _id: u._id.toString(),
      judul: u.judul,
      mapel: mapelOf(u),
      tanggalMulai: u.tanggalMulai || null,
      durasiMenit: u.durasiMenit ?? 90,
      statusSiswa,
      sedangBerjalan,
      // Siswa tidak melihat angka nilai, hanya status penilaiannya.
      statusNilai:
        h?.status === "Selesai" ? (h.perluKoreksi ? "Menunggu Penilaian" : "Sudah Dinilai") : null,
    };
  });

  return NextResponse.json(data);
}

export const GET = auditable(handleGET);
