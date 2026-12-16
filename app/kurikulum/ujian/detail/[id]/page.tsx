"use client";

import { useParams } from "next/navigation";
import {
  Card,
  CardTitle,
  DetailHead,
  DetailNav,
  DetailShell,
  InfoRows,
  NoteBar,
  StatusUjian,
  fmtTanggal,
  fmtWaktu,
  useFetch,
} from "@/components/petugas/ui";

interface Data {
  judul: string;
  kelas: string;
  guru: string;
  status: string;
  tanggalMulai: string | null;
  tanggalSelesai: string | null;
  durasiMenit: number | null;
  tipeUjian: string;
  naskah: string;
  jumlahSoal: number;
  pesertaSelesai: number;
  totalSiswa: number;
}

export default function DetailUjianPage() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error } = useFetch<Data>(`/api/petugas/ujian/${id}`);

  return (
    <DetailShell title="Detail Ujian" loading={loading} error={error}>
      {data && (
        <>
          <DetailNav
            crumbs={[
              { label: "Dashboard", href: "/kurikulum/dashboard" },
              { label: "Lihat Ujian", href: "/kurikulum/ujian" },
              { label: "Detail" },
            ]}
            backHref="/kurikulum/ujian"
            backLabel="Kembali ke Lihat Ujian"
          />

          <DetailHead
            kicker="Ujian Platform"
            title={data.judul}
            sub={`${data.kelas} / ${data.guru} / ${fmtTanggal(data.tanggalMulai)}`}
            badge={<StatusUjian status={data.status} />}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 mt-5">
            <Card hl>
              <CardTitle>Informasi Ujian</CardTitle>
              <InfoRows
                rows={[
                  ["Judul ujian", data.judul],
                  ["Kelas", data.kelas],
                  ["Guru", data.guru],
                  ["Tanggal", fmtTanggal(data.tanggalMulai)],
                  ["Status", <StatusUjian key="s" status={data.status} />],
                ]}
              />
            </Card>

            <Card>
              <CardTitle>Pengaturan Pelaksanaan</CardTitle>
              <InfoRows
                rows={[
                  ["Waktu mulai", data.tanggalMulai ? fmtWaktu(data.tanggalMulai) : null],
                  ["Waktu selesai", data.tanggalSelesai ? fmtWaktu(data.tanggalSelesai) : null],
                  ["Durasi", data.durasiMenit ? `${data.durasiMenit} menit` : null],
                  ["Jumlah soal", data.jumlahSoal ? `${data.jumlahSoal} soal` : null],
                  ["Jenis soal", data.tipeUjian],
                ]}
              />
            </Card>
          </div>

          <div className="mt-5">
            <Card>
              <CardTitle>Soal &amp; Hasil Pelaksanaan</CardTitle>
              <InfoRows
                rows={[
                  ["Naskah soal", data.naskah],
                  [
                    "Hasil per peserta",
                    `${data.pesertaSelesai} dari ${data.totalSiswa} siswa sudah selesai`,
                  ],
                ]}
              />
            </Card>
          </div>

          <NoteBar>
            Nilai siswa pada ujian ini dihitung di menu Nilai, bukan di halaman ini.
          </NoteBar>
        </>
      )}
    </DetailShell>
  );
}
