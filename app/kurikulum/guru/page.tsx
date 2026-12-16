"use client";

import { DataTablePage, Nama } from "@/components/petugas/ui";

export default function KurikulumGuruPage() {
  return (
    <DataTablePage
      title="Lihat Guru"
      panelTitle="Data Guru"
      endpoint="/api/petugas/guru"
      searchLabel="Cari Guru"
      searchPlaceholder="Masukkan nama guru..."
      searchText={(g) => `${g.name} ${g.username} ${g.mapel}`}
      detailHref={(g) => `/kurikulum/guru/detail/${g._id}`}
      columns={[
        { label: "Nama Guru", render: (g) => <Nama>{g.name}</Nama> },
        { label: "Username", render: (g) => <span className="text-gray-500">{g.username}</span> },
        { label: "Mapel", render: (g) => <span className="text-ink font-semibold">{g.mapel}</span> },
        {
          label: "Kelas",
          render: (g) =>
            g.kelas.length ? g.kelas.map((k: any) => k.namaKelas).join(", ") : "-",
        },
      ]}
    />
  );
}
