"use client";

import { DataTablePage, Nama } from "@/components/petugas/ui";

export default function KepsekGuruPage() {
  return (
    <DataTablePage
      title="Lihat Guru"
      panelTitle="Data Guru"
      endpoint="/api/petugas/guru"
      searchInPanel
      searchLabel="Cari Guru"
      searchPlaceholder="Cari nama guru atau mapel..."
      searchText={(g) => `${g.name} ${g.mapel}`}
      columns={[
        { label: "Nama Guru", render: (g) => <Nama>{g.name}</Nama> },
        { label: "Mata Pelajaran", render: (g) => g.mapel },
        {
          label: "Jumlah Kelas",
          render: (g) => (
            <span className="inline-block bg-panel2 border border-border1 text-accent text-[10px] font-bold px-2 py-0.5 rounded-sm">
              {g.jumlahKelas} Kelas
            </span>
          ),
        },
      ]}
    />
  );
}
