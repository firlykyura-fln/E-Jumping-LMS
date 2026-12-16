"use client";

import { useParams } from "next/navigation";
import {
  Badge,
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
  fileUrl: string;
  file: string;
  ext: string;
  ukuran: string;
  tanggalUnggah: string | null;
}

export default function DetailMateriPage() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error } = useFetch<Data>(`/api/petugas/materi/${id}`);

  return (
    <DetailShell title="Detail Materi" loading={loading} error={error}>
      {data && (
        <>
          <DetailNav
            crumbs={[
              { label: "Dashboard", href: "/kurikulum/dashboard" },
              { label: "Lihat Materi", href: "/kurikulum/materi" },
              { label: "Detail" },
            ]}
            backHref="/kurikulum/materi"
            backLabel="Kembali ke Lihat Materi"
          />

          <DetailHead
            kicker="Materi Ajar"
            title={data.judul}
            sub={`${data.kelas} / Guru pengampu: ${data.guru}`}
            badge={data.ext ? <Badge tone="solid">{data.ext}</Badge> : undefined}
          />

          <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-7 mt-5">
            <div className="space-y-7">
              <Card hl>
                <CardTitle>Dokumen Materi</CardTitle>
                {data.file ? (
                  <div className="flex items-center justify-between gap-4 border border-border1 bg-panel2 rounded-sm px-4 py-3">
                    <div>
                      <p className="text-accent font-extrabold text-sm">{data.file}</p>
                      <p className="text-[10px] text-gray-500 mt-0.5">
                        Ukuran berkas: {data.ukuran || "—"}
                      </p>
                    </div>
                    {data.fileUrl && (
                      <a
                        href={data.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-accent-solid-sm"
                      >
                        Buka
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500 text-xs">Materi ini belum punya berkas.</p>
                )}
              </Card>

              <Card>
                <CardTitle>Deskripsi &amp; Tujuan Pembelajaran</CardTitle>
                <InfoRows
                  rows={[
                    ["Deskripsi materi", data.deskripsi],
                    ["Tujuan pembelajaran", null],
                  ]}
                />
              </Card>
            </div>

            <Card>
              <CardTitle>Informasi Materi</CardTitle>
              <InfoRows
                rows={[
                  ["Judul materi", data.judul],
                  ["Mapel", data.mapel],
                  ["Kelas", data.kelas],
                  ["Guru pengampu", data.guru],
                  ["File", data.file],
                  ["Tanggal unggah", fmtTanggal(data.tanggalUnggah)],
                  ["Status publikasi", null],
                ]}
              />
            </Card>
          </div>

          <NoteBar>
            Tujuan pembelajaran dan status publikasi belum tersedia di data sistem.
          </NoteBar>
        </>
      )}
    </DetailShell>
  );
}
