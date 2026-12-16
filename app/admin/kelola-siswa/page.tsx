"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

interface SiswaItem {
  _id: string;
  name: string;
  username: string;
  kelas: { _id: string; namaKelas: string } | null;
}

export default function KelolaSiswaPage() {
  const router = useRouter();
  const [data, setData] = useState<SiswaItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    const res = await fetch("/api/admin/siswa");
    setData(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus siswa ini?")) return;
    await fetch(`/api/admin/siswa/${id}`, { method: "DELETE" });
    loadData();
  }

  const filtered = data.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <Topbar title="Kelola Data Siswa" />
      <div className="p-8">
        <div className="flex items-center gap-4 mb-4">
          <input
            type="text"
            placeholder="Masukkan nama siswa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 lms-input bg-panel2 px-3 border border-border1 rounded-sm"
          />
          <button
            onClick={() => router.push("/admin/kelola-siswa/import")}
            className="border border-accent text-accent hover:bg-accent hover:text-black text-xs font-bold uppercase px-4 py-2 rounded-sm whitespace-nowrap transition-colors"
          >
            Import Excel
          </button>
          <button
            onClick={() => router.push("/admin/kelola-siswa/tambah")}
            className="btn-accent whitespace-nowrap"
          >
            + Tambah Siswa
          </button>
        </div>

        <div className="lms-card p-7">
          <p className="lms-panel-title mb-6">Tabel Kelola Siswa</p>
          <table className="lms-table">
            <thead>
              <tr>
                <th className="w-10">No</th>
                <th>Nama Siswa</th>
                <th>Username</th>
                <th>Kelas</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={5}>Memuat data...</td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={5}>Belum ada data siswa.</td>
                </tr>
              )}
              {filtered.map((s, i) => (
                <tr key={s._id}>
                  <td>{i + 1}</td>
                  <td className="text-ink font-semibold">{s.name}</td>
                  <td>{s.username}</td>
                  <td>{s.kelas ? s.kelas.namaKelas : "-"}</td>
                  <td className="text-right space-x-2">
                    <Link
                      href={`/admin/kelola-siswa/edit/${s._id}`}
                      className="btn-accent-solid-sm inline-block"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(s._id)}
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
