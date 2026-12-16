import ExcelJS from "exceljs";
import { daftarSiswa, denganRataRata, daftarProyek, ringkasProyekPerKelas } from "@/lib/petugasData";
import { hitungNilaiSiswa } from "@/lib/siswaNilai";

export type TipeLaporan = "Summary Proyek" | "Data Siswa" | "Nilai Akhir";
export const TIPE_LAPORAN: TipeLaporan[] = ["Summary Proyek", "Data Siswa", "Nilai Akhir"];

interface Opsi {
  kelasId?: string;
  kelasNama: string;
  semester: string; // label yang dicetak di judul, mis. "2026/2027 - Ganjil"
  periode?: string | null; // kode semester untuk menyaring nilai; kosong = semua
}

const KUNING = "FFE2FF2E";

function styleHeader(ws: ExcelJS.Worksheet, row: number) {
  ws.getRow(row).eachCell((c) => {
    c.font = { bold: true, color: { argb: "FF000000" } };
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: KUNING } };
    c.alignment = { vertical: "middle" };
  });
}

function judul(ws: ExcelJS.Worksheet, teks: string, opsi: Opsi, lebar: number) {
  ws.mergeCells(1, 1, 1, lebar);
  ws.getCell(1, 1).value = teks;
  ws.getCell(1, 1).font = { bold: true, size: 14 };
  ws.mergeCells(2, 1, 2, lebar);
  ws.getCell(2, 1).value = `Kelas: ${opsi.kelasNama}   |   Semester: ${opsi.semester}   |   Dibuat: ${new Date().toLocaleString("id-ID")}`;
  ws.getCell(2, 1).font = { italic: true, color: { argb: "FF666666" } };
}

const fmtTgl = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })
    : "-";

export async function buatLaporan(tipe: TipeLaporan, opsi: Opsi): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "E-Jumping Platform";
  wb.created = new Date();

  if (tipe === "Summary Proyek") {
    const proyek = await daftarProyek(opsi.kelasId);

    const ws = wb.addWorksheet("Ringkasan per Kelas");
    judul(ws, "Summary Proyek", opsi, 5);
    ws.addRow([]);
    ws.addRow(["Kelas", "Proyek Diberikan", "Dalam Proses", "Selesai", "Rasio Selesai (%)"]);
    styleHeader(ws, 4);
    ringkasProyekPerKelas(proyek).forEach((r) =>
      ws.addRow([r.kelas, r.diberikan, r.dalamProses, r.selesai, r.rasio])
    );
    ws.columns = [{ width: 18 }, { width: 18 }, { width: 16 }, { width: 12 }, { width: 18 }];

    const ws2 = wb.addWorksheet("Daftar Proyek");
    ws2.addRow(["No", "Judul Proyek", "Kelas", "Guru", "Status", "Deadline"]);
    styleHeader(ws2, 1);
    proyek.forEach((p, i) =>
      ws2.addRow([i + 1, p.judul, p.kelas, p.guru, p.status, fmtTgl(p.deadline)])
    );
    ws2.columns = [{ width: 6 }, { width: 38 }, { width: 14 }, { width: 24 }, { width: 18 }, { width: 14 }];
  }

  if (tipe === "Data Siswa") {
    let siswa = await daftarSiswa();
    if (opsi.kelasId) siswa = siswa.filter((s) => s.kelasId === opsi.kelasId);
    const data = await denganRataRata(siswa, opsi.periode);

    const ws = wb.addWorksheet("Data Siswa");
    judul(ws, "Data Siswa", opsi, 5);
    ws.addRow([]);
    ws.addRow(["No", "Nama Siswa", "NIS", "Kelas", "Rata-rata Nilai"]);
    styleHeader(ws, 4);
    data.forEach((s, i) => ws.addRow([i + 1, s.name, s.nis, s.kelas, s.rataRata ?? "-"]));
    ws.columns = [{ width: 6 }, { width: 30 }, { width: 16 }, { width: 14 }, { width: 16 }];
  }

  if (tipe === "Nilai Akhir") {
    let siswa = await daftarSiswa();
    if (opsi.kelasId) siswa = siswa.filter((s) => s.kelasId === opsi.kelasId);

    const ws = wb.addWorksheet("Nilai Akhir");
    judul(ws, "Rekap Nilai Akhir", opsi, 8);
    ws.addRow([]);
    ws.addRow(["Nama Siswa", "NIS", "Kelas", "Mapel", "Nilai Tugas & Kuis", "Nilai Ujian", "Nilai Akhir", "Status"]);
    styleHeader(ws, 4);

    const CHUNK = 10;
    for (let i = 0; i < siswa.length; i += CHUNK) {
      const bagian = siswa.slice(i, i + CHUNK);
      const hasil = await Promise.all(
        bagian.map((s) => hitungNilaiSiswa(s._id, s.kelasId || null, { periode: opsi.periode }))
      );
      bagian.forEach((s, idx) => {
        hasil[idx].rekap.forEach((r) =>
          ws.addRow([
            s.name,
            s.nis,
            s.kelas,
            r.mapel,
            r.nilaiTugas ?? "-",
            r.nilaiUjian ?? "-",
            r.nilaiAkhir ?? "-",
            r.status === "Belum Lulus" ? "Remidi" : r.status,
          ])
        );
      });
    }
    ws.columns = [
      { width: 28 }, { width: 14 }, { width: 12 }, { width: 22 },
      { width: 12 }, { width: 12 }, { width: 12 }, { width: 12 },
    ];
  }

  const buf = await wb.xlsx.writeBuffer();
  return Buffer.from(buf as ArrayBuffer);
}
