"use client";

import {
  DataTablePage,
  Nama,
  StatusProyek,
  fmtTanggal,
} from "@/components/petugas/ui";

export default function KepsekProyekPage() {
  return (
    <DataTablePage
      title="Lihat Proyek"
      panelTitle="Data Proyek"
      endpoint="/api/petugas/proyek"
      searchInPanel
      searchLabel="Cari Proyek"
      searchPlaceholder="Cari judul proyek..."
      searchText={(p) => `${p.judul} ${p.kelas} ${p.guru}`}
      columns={[
        { label: "Judul Proyek", render: (p) => <Nama>{p.judul}</Nama> },
        { label: "Kelas", render: (p) => p.kelas },
        { label: "Guru", render: (p) => p.guru },
        {
          label: "Status",
          render: (p) => <StatusProyek status={p.status} portal="kepsek" />,
        },
        { label: "Deadline", render: (p) => fmtTanggal(p.deadline) },
      ]}
    />
  );
}
