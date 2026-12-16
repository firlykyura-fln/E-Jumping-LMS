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
  useFetch,
} from "@/components/petugas/ui";

interface Data {
  guru: { _id: string; name: string; username: string; mapel: string };
  kelas: { _id: string; namaKelas: string }[];
  karya: {
    id: string;
    jenis: string;
    judul: string;
    kelas: string;
    status: string;
    tanggal: string | null;
    berkas: string;
  }[];
}

export default function DetailGuruPage() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error } = useFetch<Data>(`/api/petugas/guru/${id}`);

  return (
    <DetailShell title="Detail Guru" loading={loading} error={error}>
      {data && (
        <>
          <DetailNav
            crumbs={[
              { label: "Dashboard", href: "/kurikulum/dashboard" },
              { label: "Lihat Guru", href: "/kurikulum/guru" },
              { label: "Detail" },
            ]}
            backHref="/kurikulum/guru"
            backLabel="Kembali ke Lihat Guru"
          />

          <DetailHead
            kicker="Data Guru"
            title={data.guru.name}
            sub={`${data.guru.username} / ${data.guru.mapel || "-"}`}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 mt-5">
            <Card hl>
              <CardTitle>Identitas Guru</CardTitle>
              <InfoRows
                rows={[
                  ["Nama guru", data.guru.name],
                  ["Username", data.guru.username],
                  ["Mapel", data.guru.mapel],
                  ["NIP", null],
                  ["Kontak", null],
                ]}
              />
            </Card>

            <Card>
              <CardTitle>Kelas yang Diampu</CardTitle>
              {data.kelas.length === 0 ? (
                <p className="text-gray-500 text-xs">Belum mengampu kelas.</p>
              ) : (
                <table className="lms-table">
                  <thead>
                    <tr>
                      <th className="w-12">No</th>
                      <th>Kelas</th>
                      <th>Mapel</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.kelas.map((k, i) => (
                      <tr key={k._id}>
                        <td>{i + 1}</td>
                        <td className="text-ink font-bold">{k.namaKelas}</td>
                        <td>{data.guru.mapel || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <div className="mt-3 pt-3 border-t border-border1/60">
                <InfoRows rows={[["Jadwal mengajar", null]]} />
              </div>
            </Card>
          </div>

          <div className="mt-5">
            <Card>
              <CardTitle>Materi &amp; Ujian oleh {data.guru.name}</CardTitle>
              {data.karya.length === 0 ? (
                <p className="text-gray-500 text-xs">Belum ada materi atau ujian.</p>
              ) : (
                <table className="lms-table">
                  <thead>
                    <tr>
                      <th>Jenis</th>
                      <th>Judul</th>
                      <th>Kelas</th>
                      <th>Keterangan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.karya.map((k) => (
                      <tr key={k.jenis + k.id}>
                        <td>{k.jenis}</td>
                        <td className="text-ink font-bold">{k.judul}</td>
                        <td>{k.kelas}</td>
                        <td>
                          {k.jenis === "Materi" ? (
                            k.berkas || "-"
                          ) : (
                            <span className="flex items-center gap-2">
                              {fmtTanggal(k.tanggal)} <StatusUjian status={k.status} />
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
          </div>

          <NoteBar>
            Kelas, materi, dan ujian ditampilkan sesuai data yang tersedia. NIP, kontak,
            dan jadwal mengajar belum tersedia.
          </NoteBar>
        </>
      )}
    </DetailShell>
  );
}
