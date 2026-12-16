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
  StatusProyek,
  fmtTanggal,
  useFetch,
} from "@/components/petugas/ui";

interface Data {
  judul: string;
  kelas: string;
  guru: string;
  status: string;
  deadline: string | null;
  deskripsi: string;
  bidangProyek: string;
  lampiran: string;
  tim: { namaTim: string; anggota: string[]; statusKirim: string }[];
  tahapan: { judul: string; status: string }[];
}

export default function DetailProyekPage() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error } = useFetch<Data>(`/api/petugas/proyek/${id}`);

  const terkirim = data?.tim.filter((t) => t.statusKirim === "Sudah Kirim").length ?? 0;
  const tahapanSelesai = data?.tahapan.filter((t) => t.status === "Selesai").length ?? 0;

  return (
    <DetailShell title="Detail Proyek" loading={loading} error={error}>
      {data && (
        <>
          <DetailNav
            crumbs={[
              { label: "Dashboard", href: "/kurikulum/dashboard" },
              { label: "Lihat Proyek", href: "/kurikulum/proyek" },
              { label: "Detail" },
            ]}
            backHref="/kurikulum/proyek"
            backLabel="Kembali ke Lihat Proyek"
          />

          <DetailHead
            kicker="Proyek Kurikulum"
            title={data.judul}
            sub={`${data.kelas} / Guru pengampu: ${data.guru}`}
            badge={<StatusProyek status={data.status} />}
          />

          <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-7 mt-5">
            <div className="space-y-7">
              <Card hl>
                <CardTitle>Deskripsi &amp; Keluaran Proyek</CardTitle>
                <InfoRows
                  rows={[
                    ["Deskripsi", data.deskripsi],
                    ["Bidang proyek", data.bidangProyek],
                    ["File acuan", data.lampiran],
                    ["Tujuan proyek", null],
                  ]}
                />
              </Card>

              <Card>
                <CardTitle>Peserta &amp; Progres</CardTitle>
                <InfoRows
                  rows={[
                    [
                      "Kelompok / peserta",
                      data.tim.length ? `${data.tim.length} kelompok` : null,
                    ],
                    [
                      "Tahapan pelaksanaan",
                      data.tahapan.length
                        ? `${tahapanSelesai} dari ${data.tahapan.length} tahapan selesai`
                        : null,
                    ],
                    [
                      "Berkas hasil proyek",
                      data.tim.length ? `${terkirim} dari ${data.tim.length} kelompok sudah kirim` : null,
                    ],
                  ]}
                />
              </Card>
            </div>

            <Card>
              <CardTitle>Informasi Proyek</CardTitle>
              <InfoRows
                rows={[
                  ["Judul proyek", data.judul],
                  ["Kelas", data.kelas],
                  ["Guru pengampu", data.guru],
                  ["Deadline", fmtTanggal(data.deadline)],
                  ["Status", <StatusProyek key="s" status={data.status} />],
                  ["Rubrik penilaian", null],
                ]}
              />
            </Card>
          </div>

          <NoteBar>
            Progres dan hasil proyek mengikuti data yang diisi guru dan siswa. Rubrik
            dan tujuan proyek belum tersedia.
          </NoteBar>
        </>
      )}
    </DetailShell>
  );
}
