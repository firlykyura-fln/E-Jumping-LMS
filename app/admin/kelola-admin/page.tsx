"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Topbar from "@/components/Topbar";

interface AdminItem {
  _id: string;
  name: string;
  username: string;
  createdAt?: string;
}

export default function KelolaAdminPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [data, setData] = useState<AdminItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    const res = await fetch("/api/admin/admin");
    setData(res.ok ? await res.json() : []);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus admin ini?")) return;
    setError("");
    const res = await fetch(`/api/admin/admin/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.message || "Gagal menghapus admin");
      return;
    }
    loadData();
  }

  const filtered = data.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <Topbar title="Kelola Data Admin" />
      <div className="p-8">
        <div className="flex items-center gap-6 mb-6">
          <input
            type="text"
            placeholder="Masukkan nama admin..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 lms-input bg-panel2 px-3 border border-border1 rounded-sm"
          />
          <button
            onClick={() => router.push("/admin/kelola-admin/tambah")}
            className="btn-accent whitespace-nowrap"
          >
            + Tambah Admin
          </button>
        </div>

        {error && <p className="text-danger text-xs mb-4">{error}</p>}

        <div className="lms-card p-7">
          <p className="lms-panel-title mb-6">Tabel Kelola Admin</p>
          <table className="lms-table">
            <thead>
              <tr>
                <th className="w-10">No</th>
                <th>Nama Lengkap</th>
                <th>Username</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={4}>Memuat data...</td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={4}>Belum ada data admin.</td>
                </tr>
              )}
              {filtered.map((a, i) => {
                const diriSendiri = a._id === session?.user?.id;
                return (
                  <tr key={a._id}>
                    <td>{i + 1}</td>
                    <td className="text-ink font-semibold">
                      {a.name}
                      {diriSendiri && (
                        <span className="ml-2 bg-accent text-black text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-sm">
                          Kamu
                        </span>
                      )}
                    </td>
                    <td>{a.username}</td>
                    <td className="text-right space-x-3">
                      <Link
                        href={`/admin/kelola-admin/edit/${a._id}`}
                        className="btn-accent-solid-sm inline-block"
                      >
                        Edit
                      </Link>
                      {!diriSendiri && (
                        <button
                          onClick={() => handleDelete(a._id)}
                          className="btn-danger-solid"
                        >
                          Hapus
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
