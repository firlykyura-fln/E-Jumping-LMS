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
  fmtTanggal,
  useFetch,
} from "@/components/petugas/ui";

interface Data {
  judul: string;
  mapel: string;
  kelas: string;
  guru: string;
  deskripsi: string;
  deadline: string | null;
  totalSiswa: number;
  terkumpul: number;
  dinilai: number;
}

export default function DetailTugasPage() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error } = useFetch<Data>(`/api/petugas/tugas/${id}`);

  return (
    <DetailShell title="Detail Tugas" loading={loading} error={error}>
      {data && (
        <>
          <DetailNav
            crumbs={[
              { label: "Dashboard", href: "/kurikulum/dashboard" },
              { label: "Lihat Tugas", href: "/kurikulum/tugas" },
              { label: "Detail" },
            ]}
            backHref="/kurikulum/tugas"
            backLabel="Kembali ke Lihat Tugas"
          />

          <DetailHead
            kicker="Tugas"
            title={data.judul}
            sub={`${data.mapel} / ${data.kelas} / ${data.guru}`}
          />

          <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-7 mt-5">
            <div className="space-y-7">
              <Card hl>
                <CardTitle>Instruksi Tugas</CardTitle>
                {data.deskripsi ? (
                  <p className="text-xs text-gray-300 leading-relaxed whitespace-pre-line">
                    {data.deskripsi}
                  </p>
                ) : (
                  <p className="text-xs text-gray-500">Belum tersedia</p>
                )}
              </Card>

              <Card>
                <CardTitle>Pengumpulan &amp; Penilaian</CardTitle>
                <InfoRows
                  rows={[
                    ["Jumlah pengumpulan", `${data.terkumpul} dari ${data.totalSiswa} siswa`],
                    ["Sudah dinilai", `${data.dinilai} dari ${data.terkumpul} pengumpulan`],
                    ["Rubrik penilaian", null],
                  ]}
                />
              </Card>
            </div>

            <Card>
              <CardTitle>Informasi Tugas</CardTitle>
              <InfoRows
                rows={[
                  ["Judul", data.judul],
                  ["Mapel", data.mapel],
                  ["Kelas", data.kelas],
                  ["Guru pengampu", data.guru],
                  ["Deadline", fmtTanggal(data.deadline)],
                  ["Lampiran", null],
                  ["Status publikasi", null],
                ]}
              />
            </Card>
          </div>

          <NoteBar>
            Lampiran, rubrik, dan status publikasi belum tersedia di data sistem.
          </NoteBar>
        </>
      )}
    </DetailShell>
  );
}
