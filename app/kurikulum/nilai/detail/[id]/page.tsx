"use client";

import { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import {
  Card,
  CardTitle,
  DetailHead,
  DetailNav,
  DetailShell,
  InfoRows,
  NoteBar,
  StatusNilai,
  fmtWaktu,
  useFetch,
} from "@/components/petugas/ui";

interface Data {
  siswa: { _id: string; name: string; nis: string; kelas: string };
  mapel: string;
  nilai: {
    nilaiTugas: number | null;
    nilaiUjian: number | null;
    nilaiAkhir: number | null;
    status: string;
  } | null;
  kkm: number;
  bobot: { tugas: number; ujian: number };
  generatedAt: string;
}

const tampil = (n: number | null | undefined) =>
  n === null || n === undefined ? "-" : n;

function Isi() {
  const { id } = useParams<{ id: string }>();
  const sp = useSearchParams();
  const mapel = sp.get("mapel") || "";
  const periodeQ = sp.get("periode") || "";
  const { data, loading, error } = useFetch<Data>(
    `/api/petugas/nilai/${id}?mapel=${encodeURIComponent(mapel)}&periode=${encodeURIComponent(periodeQ)}`
  );

  return (
    <DetailShell title="Detail Nilai Siswa" loading={loading} error={error}>
      {data && (
        <>
          <DetailNav
            crumbs={[
              { label: "Dashboard", href: "/kurikulum/dashboard" },
              { label: "Nilai", href: "/kurikulum/nilai" },
              { label: "Detail" },
            ]}
            backHref="/kurikulum/nilai"
            backLabel="Kembali ke Nilai"
          />

          <DetailHead
            kicker="Nilai Akhir Generated"
            title={data.siswa.name}
            sub={`${data.mapel || "-"} / ${data.siswa.kelas} / NIS ${data.siswa.nis}`}
            badge={data.nilai ? <StatusNilai status={data.nilai.status} /> : undefined}
          />

          {!data.nilai ? (
            <p className="text-gray-500 text-sm mt-5">
              Belum ada nilai untuk mapel ini.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-5">
                <div className="lms-card p-5">
                  <p className="text-[10px] uppercase tracking-wide font-bold text-gray-400">
                    Nilai Tugas &amp; Kuis
                  </p>
                  <p className="text-4xl font-extrabold text-ink mt-2">
                    {tampil(data.nilai.nilaiTugas)}
                  </p>
                </div>
                <div className="lms-card p-5">
                  <p className="text-[10px] uppercase tracking-wide font-bold text-gray-400">
                    Nilai Ujian
                  </p>
                  <p className="text-4xl font-extrabold text-ink mt-2">
                    {tampil(data.nilai.nilaiUjian)}
                  </p>
                </div>
                <div className="bg-accent text-black rounded-md p-4">
                  <p className="text-[10px] uppercase tracking-wide font-bold">Nilai Akhir</p>
                  <p className="text-4xl font-extrabold mt-2">
                    {tampil(data.nilai.nilaiAkhir)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-7 mt-5">
                <Card hl>
                  <CardTitle>Rincian Nilai Siswa</CardTitle>
                  <table className="lms-table">
                    <thead>
                      <tr>
                        <th>Komponen</th>
                        <th>Nilai</th>
                        <th>Keterangan</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="text-ink font-bold">Nilai tugas &amp; kuis</td>
                        <td className="text-ink font-bold">{tampil(data.nilai.nilaiTugas)}</td>
                        <td>Rata-rata tugas dan kuis yang sudah dinilai</td>
                      </tr>
                      <tr>
                        <td className="text-ink font-bold">Nilai ujian</td>
                        <td className="text-ink font-bold">{tampil(data.nilai.nilaiUjian)}</td>
                        <td>Rata-rata skor ujian yang sudah selesai</td>
                      </tr>
                      <tr>
                        <td className="text-ink font-bold">Nilai akhir</td>
                        <td className="text-ink font-bold">{tampil(data.nilai.nilaiAkhir)}</td>
                        <td>Hasil perhitungan bobot tugas dan ujian</td>
                      </tr>
                    </tbody>
                  </table>
                </Card>

                <Card>
                  <CardTitle>Perhitungan &amp; Status</CardTitle>
                  <InfoRows
                    rows={[
                      ["Status", <StatusNilai key="s" status={data.nilai.status} />],
                      ["Bobot nilai tugas", `${data.bobot.tugas}%`],
                      ["Bobot nilai ujian", `${data.bobot.ujian}%`],
                      ["Rumus nilai akhir", "Rata-rata tugas dan ujian"],
                      ["KKM", String(data.kkm)],
                      ["Waktu generate", fmtWaktu(data.generatedAt)],
                    ]}
                  />
                </Card>
              </div>
            </>
          )}

          <NoteBar>
            Nilai dihitung langsung dari tugas dan ujian terbaru. Bila hanya salah satu
            komponen yang ada, nilai akhir memakai komponen tersebut.
          </NoteBar>
        </>
      )}
    </DetailShell>
  );
}

export default function DetailNilaiPage() {
  return (
    <Suspense fallback={null}>
      <Isi />
    </Suspense>
  );
}
