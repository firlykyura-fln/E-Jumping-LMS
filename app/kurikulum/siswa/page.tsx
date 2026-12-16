"use client";

import { DataTablePage, Nama } from "@/components/petugas/ui";

export default function KurikulumSiswaPage() {
  return (
    <DataTablePage
      title="Lihat Siswa"
      panelTitle="Data Siswa"
      endpoint="/api/petugas/siswa"
      searchLabel="Cari Siswa"
      searchPlaceholder="Masukkan nama / NIS siswa..."
      searchText={(s) => `${s.name} ${s.nis}`}
      kelasFilter
      detailHref={(s) => `/kurikulum/siswa/detail/${s._id}`}
      columns={[
        { label: "Nama Siswa", render: (s) => <Nama>{s.name}</Nama> },
        { label: "NIS", render: (s) => <span className="text-gray-500">{s.nis}</span> },
        { label: "Kelas", render: (s) => <span className="text-ink font-semibold">{s.kelas}</span> },
      ]}
    />
  );
}
