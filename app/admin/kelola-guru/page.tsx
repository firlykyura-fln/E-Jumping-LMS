"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

interface GuruItem {
  _id: string;
  name: string;
  username: string;
  mataPelajaran?: string;
  mapel?: { _id: string; nama: string }[];
  jumlahKelas?: number;
  maxKelas?: number;
}

export default function KelolaGuruPage() {
  const router = useRouter();
  const [data, setData] = useState<GuruItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/guru");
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
    if (!confirm("Yakin ingin menghapus guru ini?")) return;
    await fetch(`/api/admin/guru/${id}`, { method: "DELETE" });
    loadData();
  }

  const filtered = data.filter(
    (g) =>
      g.name.toLowerCase().includes(search.toLowerCase()) ||
      g.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <Topbar title="Kelola Data Guru" />
      <div className="p-8">
        <div className="flex items-center gap-4 mb-4">
          <input
            type="text"
            placeholder="Masukkan nama guru..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 lms-input bg-panel2 px-3 border border-border1 rounded-sm"
          />
          <button
            onClick={() => router.push("/admin/kelola-guru/import")}
            className="border border-accent text-accent hover:bg-accent hover:text-black text-xs font-bold uppercase px-4 py-2 rounded-sm whitespace-nowrap transition-colors"
          >
            Import Excel
          </button>
          <button
            onClick={() => router.push("/admin/kelola-guru/tambah")}
            className="btn-accent whitespace-nowrap"
          >
            + Tambah Guru
          </button>
        </div>

        <div className="lms-card p-7">
          <p className="lms-panel-title mb-6">Tabel Kelola Guru</p>
          <table className="lms-table">
            <thead>
              <tr>
                <th className="w-10">No</th>
                <th>Nama Guru</th>
                <th>Username</th>
                <th>Mata Pelajaran</th>
                <th>Kelas Diajar</th>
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
                  <td colSpan={6}>Belum ada data guru.</td>
                </tr>
              )}
              {filtered.map((g, i) => (
                <tr key={g._id}>
                  <td>{i + 1}</td>
                  <td className="text-ink font-semibold">{g.name}</td>
                  <td>{g.username}</td>
                  <td>
                    {g.mapel && g.mapel.length > 0
                      ? g.mapel.map((m) => m.nama).join(", ")
                      : g.mataPelajaran || "-"}
                  </td>
                  <td>
                    {g.jumlahKelas ?? 0}/{g.maxKelas ?? "-"}
                  </td>
                  <td className="text-right space-x-2">
                    <Link
                      href={`/admin/kelola-guru/edit/${g._id}`}
                      className="btn-accent-solid-sm inline-block"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(g._id)}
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
