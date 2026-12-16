"use client";

import { useEffect, useState, FormEvent } from "react";
import Topbar from "@/components/Topbar";

interface MapelItem {
  _id: string;
  nama: string;
  kode: string;
  deskripsi: string;
  jumlahGuru: number;
  jumlahJadwal: number;
}

export default function KelolaMapelPage() {
  const [data, setData] = useState<MapelItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [editId, setEditId] = useState<string | null>(null);
  const [nama, setNama] = useState("");
  const [kode, setKode] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/mapel");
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

  function resetForm() {
    setEditId(null);
    setNama("");
    setKode("");
    setDeskripsi("");
    setError("");
  }

  function mulaiEdit(m: MapelItem) {
    setEditId(m._id);
    setNama(m.nama);
    setKode(m.kode);
    setDeskripsi(m.deskripsi);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    const res = await fetch(editId ? `/api/admin/mapel/${editId}` : "/api/admin/mapel", {
      method: editId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nama, kode, deskripsi }),
    });
    setSaving(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.message || "Gagal menyimpan mata pelajaran");
      return;
    }
    resetForm();
    loadData();
  }

  async function handleDelete(m: MapelItem) {
    if (!confirm(`Hapus mata pelajaran "${m.nama}"?`)) return;
    const res = await fetch(`/api/admin/mapel/${m._id}`, { method: "DELETE" });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      alert(j.message || "Gagal menghapus");
      return;
    }
    loadData();
  }

  const filtered = data.filter(
    (m) =>
      m.nama.toLowerCase().includes(search.toLowerCase()) ||
      m.kode.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <Topbar title="Kelola Mata Pelajaran" />
      <div className="p-8 flex flex-wrap gap-6 items-start">
        <div className="lms-card p-6 w-full max-w-sm">
          <div className="flex justify-between items-center mb-5">
            <p className="lms-panel-title">
              {editId ? "Ubah Mata Pelajaran" : "Tambah Mata Pelajaran"}
            </p>
            <span className="text-[10px] text-gray-500 uppercase">Form Data</span>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="lms-label">Nama Mata Pelajaran</label>
              <input
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Matematika"
                className="lms-input"
              />
            </div>
            <div>
              <label className="lms-label">Kode (opsional)</label>
              <input
                value={kode}
                onChange={(e) => setKode(e.target.value)}
                placeholder="Contoh: MTK"
                className="lms-input"
              />
            </div>
            <div>
              <label className="lms-label">Deskripsi (opsional)</label>
              <input
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                className="lms-input"
              />
            </div>
            {error && <p className="text-danger text-xs">{error}</p>}
            <div className="flex gap-3 pt-1">
              {editId && (
                <button type="button" onClick={resetForm} className="btn-outline-danger">
                  Batal
                </button>
              )}
              <button type="submit" disabled={saving} className="btn-accent">
                {saving ? "Menyimpan..." : editId ? "Simpan Perubahan" : "Tambah"}
              </button>
            </div>
          </form>
        </div>

        <div className="flex-1 min-w-[320px]">
          <input
            type="text"
            placeholder="Cari mata pelajaran..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full lms-input bg-panel2 px-3 border border-border1 rounded-sm mb-4"
          />
          <div className="lms-card p-7">
            <p className="lms-panel-title mb-6">Daftar Mata Pelajaran</p>
            <table className="lms-table">
              <thead>
                <tr>
                  <th className="w-10">No</th>
                  <th>Mata Pelajaran</th>
                  <th>Kode</th>
                  <th>Guru</th>
                  <th>Jadwal</th>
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
                    <td colSpan={6}>Belum ada mata pelajaran.</td>
                  </tr>
                )}
                {filtered.map((m, i) => (
                  <tr key={m._id}>
                    <td>{i + 1}</td>
                    <td className="text-ink font-semibold">{m.nama}</td>
                    <td>{m.kode || "-"}</td>
                    <td>{m.jumlahGuru}</td>
                    <td>{m.jumlahJadwal}</td>
                    <td className="text-right space-x-2">
                      <button onClick={() => mulaiEdit(m)} className="btn-accent-solid-sm">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(m)} className="btn-danger-solid">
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
    </div>
  );
}
