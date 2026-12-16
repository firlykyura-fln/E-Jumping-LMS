import { auditable } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireSiswaSession } from "@/lib/requireSiswa";
import { getSiswa, kelasIdOf, fileMeta } from "@/lib/siswa";
import { statusProyekSiswa } from "@/lib/siswaProyek";
import Proyek from "@/models/Proyek";

/** Anggota disimpan sebagai string, mis. "Rise Kujikawa - Desain Publikasi". */
function parseAnggota(str: string) {
  const [nama, ...rest] = str.split(" - ");
  const peran = rest.join(" - ").trim();
  return {
    nama: nama.trim(),
    peran,
    ketua: /ketua/i.test(peran),
  };
}

async function handleGET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireSiswaSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const siswa = await getSiswa(session.user.id);
  const kelasId = kelasIdOf(siswa);

  const p: any = await Proyek.findById(params.id).populate("kelas", "namaKelas");
  if (!p || !kelasId || (p.kelas?._id ?? p.kelas).toString() !== kelasId) {
    return NextResponse.json({ message: "Proyek tidak ditemukan" }, { status: 404 });
  }

  // Cari kelompok tempat siswa ini terdaftar (dicocokkan lewat nama)
  const namaSaya = (siswa.name || "").trim().toLowerCase();
  const tim = (p.tim || []).find((t: any) =>
    (t.anggota || []).some(
      (a: string) => parseAnggota(a).nama.toLowerCase() === namaSaya
    )
  );

  const meta = await fileMeta(p.fileLampiran);
  const files = p.fileLampiran
    ? [
        {
          nama: p.fileLampiran.split("/").pop()?.replace(/^\d+-/, "") || "lampiran",
          url: p.fileLampiran,
          sizeLabel: meta.sizeLabel,
          tanggal: p.updatedAt,
        },
      ]
    : [];

  return NextResponse.json({
    _id: p._id.toString(),
    judul: p.judul,
    kelas: p.kelas?.namaKelas || "-",
    deadline: p.deadline || null,
    status: statusProyekSiswa(p),
    deskripsi: p.deskripsi || "",
    bidangProyek: p.bidangProyek || "",
    namaTim: tim?.namaTim || "",
    // Siswa tidak melihat angka nilai kelompok, hanya status sudah/belum dinilai.
    dinilai: typeof tim?.nilai === "number",
    anggota: tim
      ? (tim.anggota || []).map((a: string) => {
          const x = parseAnggota(a);
          return { ...x, saya: x.nama.toLowerCase() === namaSaya };
        })
      : [],
    tahapan: (p.tahapan || []).map((t: any) => ({
      judul: t.judul,
      deskripsi: t.deskripsi || "",
      status: t.status,
    })),
    files,
  });
}

export const GET = auditable(handleGET);
