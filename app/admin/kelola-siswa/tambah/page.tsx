"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

interface KelasItem {
  _id: string;
  namaKelas: string;
}

export default function TambahSiswaPage() {
  const router = useRouter();
  const [kelasList, setKelasList] = useState<KelasItem[]>([]);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [kelas, setKelas] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/admin/kelas")
      .then((res) => res.json())
      .then((data) => setKelasList(data));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/admin/siswa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, username, password, kelas }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message || "Gagal menambah siswa");
      return;
    }

    router.push("/admin/kelola-siswa");
  }

  return (
    <div>
      <Topbar title="Tambah Data Siswa" />
      <div className="p-8 flex justify-center">
        <div className="lms-card max-w-md w-full p-6">
          <div className="flex justify-between items-center mb-5">
            <p className="lms-panel-title">Tambah Siswa Baru</p>
            <span className="text-[10px] text-gray-500 uppercase">Form Data</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label className="lms-label">Nama Lengkap Siswa</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masukkan nama lengkap siswa..."
                className="lms-input"
              />
            </div>

            <div>
              <label className="lms-label">Username / NIS Siswa</label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username untuk login"
                className="lms-input"
              />
            </div>

            <div>
              <label className="lms-label">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Buat password akun siswa"
                className="lms-input"
              />
            </div>

            <div>
              <label className="lms-label">Kelas Penempatan</label>
              <select
                value={kelas}
                onChange={(e) => setKelas(e.target.value)}
                className="lms-select"
              >
                <option value="">Pilih Kelas</option>
                {kelasList.map((k) => (
                  <option key={k._id} value={k._id}>
                    {k.namaKelas}
                  </option>
                ))}
              </select>
            </div>

            {error && <p className="text-danger text-xs">{error}</p>}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => router.push("/admin/kelola-siswa")}
                className="btn-outline-danger"
              >
                Batal
              </button>
              <button type="submit" disabled={loading} className="btn-accent">
                {loading ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
