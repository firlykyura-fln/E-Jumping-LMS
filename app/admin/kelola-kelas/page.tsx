"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

interface KelasItem {
  _id: string;
  namaKelas: string;
  tahunAjaran?: string;
  waliKelas: { _id: string; name: string } | null;
  guruPengajar?: { _id: string; name: string }[];
  jumlahSiswa: number;
  kapasitas?: number;
}

export default function KelolaKelasPage() {
  const router = useRouter();
  const [data, setData] = useState<KelasItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/kelas");
      const json = await res.json();
      setData(Array.isArray(json) ? json : []);
    } catch {
      setData([]);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus kelas ini?")) return;
    await fetch(`/api/admin/kelas/${id}`, { method: "DELETE" });
    loadData();
  }

  const filtered = data.filter((k) =>
    k.namaKelas.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <Topbar title="Kelola Data Kelas" />
      <div className="p-8">
        <div className="flex items-center gap-4 mb-4">
          <input
            type="text"
            placeholder="Masukkan nama kelas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 lms-input bg-panel2 px-3 border border-border1 rounded-sm"
          />
          <button
            onClick={() => router.push("/admin/kelola-kelas/import")}
            className="border border-accent text-accent hover:bg-accent hover:text-black text-xs font-bold uppercase px-4 py-2 rounded-sm whitespace-nowrap transition-colors"
          >
            Import Excel
          </button>
          <button
            onClick={() => router.push("/admin/kelola-kelas/tambah")}
            className="btn-accent whitespace-nowrap"
          >
            + Tambah Kelas
          </button>
        </div>

        <div className="lms-card p-7">
          <p className="lms-panel-title mb-6">Tabel Kelola Kelas</p>
          <table className="lms-table">
            <thead>
              <tr>
                <th className="w-10">No</th>
                <th>Nama Kelas</th>
                <th>Wali Kelas</th>
                <th>Guru Pengajar</th>
                <th>Jumlah Siswa</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={6}>Memuat data...</td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6}>Belum ada data kelas.</td>
                </tr>
              )}
              {filtered.map((k, i) => (
                <tr key={k._id}>
                  <td>{i + 1}</td>
                  <td className="text-ink font-semibold">{k.namaKelas}</td>
                  <td>{k.waliKelas ? k.waliKelas.name : "-"}</td>
                  <td>
                    {k.guruPengajar && k.guruPengajar.length > 0
                      ? k.guruPengajar.map((g) => g.name).join(", ")
                      : "-"}
                  </td>
                  <td>
                    {k.jumlahSiswa}/{k.kapasitas ?? "-"} Siswa
                    {k.kapasitas && k.jumlahSiswa >= k.kapasitas ? (
                      <span className="ml-2 text-[10px] font-bold uppercase text-danger">Penuh</span>
                    ) : null}
                  </td>
                  <td className="text-right space-x-2">
                    <Link
                      href={`/admin/kelola-kelas/edit/${k._id}`}
                      className="btn-accent-solid-sm inline-block"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(k._id)}
                      className="btn-danger-solid"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
