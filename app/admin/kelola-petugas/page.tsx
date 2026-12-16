"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

interface PetugasItem {
  _id: string;
  name: string;
  username: string;
  jabatan?: string;
}

export default function KelolaPetugasPage() {
  const router = useRouter();
  const [data, setData] = useState<PetugasItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    const res = await fetch("/api/admin/petugas");
    setData(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus petugas ini?")) return;
    await fetch(`/api/admin/petugas/${id}`, { method: "DELETE" });
    loadData();
  }

  const filtered = data.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <Topbar title="Kelola Data Petugas" />
      <div className="p-8">
        <div className="flex items-center gap-4 mb-4">
          <input
            type="text"
            placeholder="Masukkan nama petugas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 lms-input bg-panel2 px-3 border border-border1 rounded-sm"
          />
          <button
            onClick={() => router.push("/admin/kelola-petugas/tambah")}
            className="btn-accent whitespace-nowrap"
          >
            + Tambah Petugas
          </button>
        </div>

        <div className="lms-card p-7">
          <p className="lms-panel-title mb-6">Tabel Kelola Petugas</p>
          <table className="lms-table">
            <thead>
              <tr>
                <th className="w-10">No</th>
                <th>Nama Lengkap</th>
                <th>Username</th>
                <th>Jabatan</th>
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
                  <td colSpan={5}>Belum ada data petugas.</td>
                </tr>
              )}
              {filtered.map((p, i) => (
                <tr key={p._id}>
                  <td>{i + 1}</td>
                  <td className="text-ink font-semibold">{p.name}</td>
                  <td>{p.username}</td>
                  <td>{p.jabatan || "-"}</td>
                  <td className="text-right space-x-2">
                    <Link
                      href={`/admin/kelola-petugas/edit/${p._id}`}
                      className="btn-accent-solid-sm inline-block"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(p._id)}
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
