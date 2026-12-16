"use client";

import { DataTablePage, Nama } from "@/components/petugas/ui";

export default function KepsekSiswaPage() {
  return (
    <DataTablePage
      title="Lihat Siswa"
      panelTitle="Data Siswa"
      endpoint="/api/petugas/siswa?nilai=1"
      searchInPanel
      kelasFilter
      searchLabel="Cari Siswa"
      searchPlaceholder="Cari nama atau NIS..."
      searchText={(s) => `${s.name} ${s.nis}`}
      columns={[
        { label: "Nama Siswa", render: (s) => <Nama>{s.name}</Nama> },
        { label: "NIS", render: (s) => <span className="text-gray-500">{s.nis}</span> },
        { label: "Kelas", render: (s) => s.kelas },
        {
          label: "Rata-rata Nilai",
          render: (s) => (
            <span className="inline-block border border-accent text-accent text-[10px] font-bold px-2 py-0.5 rounded-sm">
              {s.rataRata === null ? "-" : s.rataRata}
            </span>
          ),
        },
      ]}
    />
  );
}
