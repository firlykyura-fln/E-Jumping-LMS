"use client";

import { DataTablePage, Nama, fmtTanggal } from "@/components/petugas/ui";

export default function KurikulumTugasPage() {
  return (
    <DataTablePage
      title="Lihat Tugas"
      panelTitle="Data Tugas"
      endpoint="/api/petugas/tugas"
      searchLabel="Cari Tugas"
      searchPlaceholder="Masukkan judul tugas / nama guru..."
      searchText={(t) => `${t.judul} ${t.guru} ${t.mapel}`}
      kelasFilter
      detailHref={(t) => `/kurikulum/tugas/detail/${t._id}`}
      columns={[
        { label: "Judul Tugas", render: (t) => <Nama>{t.judul}</Nama> },
        { label: "Mapel", render: (t) => t.mapel },
        { label: "Kelas", render: (t) => t.kelas },
        { label: "Guru Pengampu", render: (t) => t.guru },
        { label: "Deadline", render: (t) => fmtTanggal(t.deadline) },
      ]}
      footer={(n) => `Menampilkan ${n} tugas.`}
    />
  );
}
