"use client";

import {
  DataTablePage,
  Nama,
  StatusUjian,
  fmtTanggal,
} from "@/components/petugas/ui";

export default function KurikulumUjianPage() {
  return (
    <DataTablePage
      title="Lihat Ujian"
      panelTitle="Data Ujian Platform"
      endpoint="/api/petugas/ujian"
      searchLabel="Cari Ujian"
      searchPlaceholder="Ketik nama ujian..."
      searchText={(u) => `${u.judul} ${u.guru} ${u.kelas}`}
      detailHref={(u) => `/kurikulum/ujian/detail/${u._id}`}
      columns={[
        { label: "Judul Ujian", render: (u) => <Nama>{u.judul}</Nama> },
        { label: "Kelas", render: (u) => u.kelas },
        { label: "Guru", render: (u) => u.guru },
        { label: "Tanggal", render: (u) => fmtTanggal(u.tanggal) },
        { label: "Status", render: (u) => <StatusUjian status={u.status} /> },
      ]}
    />
  );
}
