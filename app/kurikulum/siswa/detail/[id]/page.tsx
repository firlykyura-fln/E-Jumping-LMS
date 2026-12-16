"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Card,
  CardTitle,
  DetailHead,
  DetailNav,
  DetailShell,
  InfoRows,
  NoteBar,
  StatusNilai,
  useFetch,
} from "@/components/petugas/ui";

interface Data {
  siswa: { _id: string; name: string; nis: string; kelas: string; tahunAjaran: string };
  rekap: {
    mapel: string;
    nilaiTugas: number | null;
    nilaiUjian: number | null;
    nilaiAkhir: number | null;
    status: string;
  }[];
}

const nilai = (n: number | null) => (n === null ? "-" : n);

export default function DetailSiswaPage() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error } = useFetch<Data>(`/api/petugas/siswa/${id}`);

  return (
    <DetailShell title="Detail Siswa" loading={loading} error={error}>
      {data && (
        <>
          <DetailNav
            crumbs={[
              { label: "Dashboard", href: "/kurikulum/dashboard" },
              { label: "Lihat Siswa", href: "/kurikulum/siswa" },
              { label: "Detail" },
            ]}
            backHref="/kurikulum/siswa"
            backLabel="Kembali ke Lihat Siswa"
          />

          <DetailHead
            kicker="Data Siswa"
            title={data.siswa.name}
            sub={`NIS ${data.siswa.nis} / ${data.siswa.kelas}`}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 mt-5">
            <Card hl>
              <CardTitle>Identitas Siswa</CardTitle>
              <InfoRows
                rows={[
                  ["Nama siswa", data.siswa.name],
                  ["NIS", data.siswa.nis],
                  ["Kelas", data.siswa.kelas],
                  ["Tahun ajaran", data.siswa.tahunAjaran],
                ]}
              />
            </Card>
            <Card>
              <CardTitle>Informasi Tambahan</CardTitle>
              <InfoRows
                rows={[
                  ["Tanggal lahir", null],
                  ["Alamat", null],
                  ["Kontak", null],
                  ["Wali siswa", null],
                ]}
              />
            </Card>
          </div>

          <div className="mt-5">
            <Card>
              <CardTitle>Ringkasan Nilai yang Tersedia</CardTitle>
              {data.rekap.length === 0 ? (
                <p className="text-gray-500 text-xs">Belum ada nilai untuk siswa ini.</p>
              ) : (
                <table className="lms-table">
                  <thead>
                    <tr>
                      <th>Mapel</th>
                      <th>Kelas</th>
                      <th>Nilai Tugas &amp; Kuis</th>
                      <th>Nilai Ujian</th>
                      <th>Nilai Akhir</th>
                      <th>Status</th>
                      <th className="text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.rekap.map((r) => (
                      <tr key={r.mapel}>
                        <td className="text-ink font-bold">{r.mapel}</td>
                        <td>{data.siswa.kelas}</td>
                        <td>{nilai(r.nilaiTugas)}</td>
                        <td>{nilai(r.nilaiUjian)}</td>
                        <td className="text-accent font-extrabold">{nilai(r.nilaiAkhir)}</td>
                        <td>
                          <StatusNilai status={r.status} />
                        </td>
                        <td className="text-right">
                          <Link
                            href={`/kurikulum/nilai/detail/${data.siswa._id}?mapel=${encodeURIComponent(r.mapel)}`}
                            className="btn-accent-solid-sm"
                          >
                            Lihat Detail Nilai
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
          </div>

          <NoteBar>
            Ringkasan nilai dihitung dari tugas dan ujian yang sudah dinilai. Informasi
            pribadi tambahan belum tersedia.
          </NoteBar>
        </>
      )}
    </DetailShell>
  );
}
