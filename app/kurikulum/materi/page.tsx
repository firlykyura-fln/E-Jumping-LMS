"use client";

import { DataTablePage, Nama } from "@/components/petugas/ui";

export default function KurikulumMateriPage() {
  return (
    <DataTablePage
      title="Lihat Materi"
      panelTitle="Data Materi Ajar"
      endpoint="/api/petugas/materi"
      searchLabel="Cari Dokumen / Judul Materi"
      searchPlaceholder="Masukkan judul materi..."
      searchText={(m) => `${m.judul} ${m.file} ${m.guru} ${m.mapel}`}
      detailHref={(m) => `/kurikulum/materi/detail/${m._id}`}
      columns={[
        { label: "Judul Materi", render: (m) => <Nama>{m.judul}</Nama> },
        { label: "Kelas", render: (m) => m.kelas },
        {
          label: "File",
          render: (m) =>
            m.file ? (
              <span className="inline-block border border-accent text-accent text-[10px] font-bold px-2 py-0.5 rounded-sm">
                {m.file}
              </span>
            ) : (
              "-"
            ),
        },
        { label: "Guru Pengampu", render: (m) => m.guru },
      ]}
    />
  );
}
