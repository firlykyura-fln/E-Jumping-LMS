"use client";

import {
  DataTablePage,
  Nama,
  StatusProyek,
  fmtTanggal,
} from "@/components/petugas/ui";

export default function KurikulumProyekPage() {
  return (
    <DataTablePage
      title="Data Proyek"
      panelTitle="Informasi & Status Pelaksanaan Proyek Kurikulum"
      endpoint="/api/petugas/proyek"
      searchLabel="Cari Proyek"
      searchPlaceholder="Cari proyek, kelas, atau nama guru pengampu..."
      searchText={(p) => `${p.judul} ${p.kelas} ${p.guru}`}
      detailHref={(p) => `/kurikulum/proyek/detail/${p._id}`}
      columns={[
        { label: "Judul Proyek Kurikulum", render: (p) => <Nama>{p.judul}</Nama> },
        { label: "Kelas", render: (p) => <span className="text-accent font-bold">{p.kelas}</span> },
        { label: "Guru Pengampu", render: (p) => p.guru },
        { label: "Deadline", render: (p) => fmtTanggal(p.deadline) },
        { label: "Status", render: (p) => <StatusProyek status={p.status} /> },
      ]}
    />
  );
}
