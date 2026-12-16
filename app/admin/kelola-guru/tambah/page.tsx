"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import MapelPicker from "@/components/admin/MapelPicker";

export default function TambahGuruPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [mapel, setMapel] = useState<string[]>([]);
  const [maxKelas, setMaxKelas] = useState("6");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/admin/guru", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, username, password, mapel, maxKelas }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message || "Gagal menambah guru");
      return;
    }

    router.push("/admin/kelola-guru");
  }

  return (
    <div>
      <Topbar title="Tambah Data Guru" />
      <div className="p-8 flex justify-center">
        <div className="lms-card max-w-md w-full p-6">
          <div className="flex justify-between items-center mb-5">
            <p className="lms-panel-title">Tambah Guru Baru</p>
            <span className="text-[10px] text-gray-500 uppercase">Form Data</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label className="lms-label">Nama Lengkap Guru</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masukkan nama lengkap guru..."
                className="lms-input"
              />
            </div>

            <div>
              <label className="lms-label">Username</label>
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
                placeholder="Buat password akun guru"
                className="lms-input"
              />
            </div>

            <MapelPicker value={mapel} onChange={setMapel} />

            <div>
              <label className="lms-label">Maksimal Kelas yang Diajar</label>
              <input
                type="number"
                min={1}
                max={30}
                required
                value={maxKelas}
                onChange={(e) => setMaxKelas(e.target.value)}
                className="lms-input"
              />
              <p className="text-[10px] text-gray-500 mt-1">
                Batas jumlah kelas yang boleh diajar guru ini (1–30).
              </p>
            </div>

            {error && <p className="text-danger text-xs">{error}</p>}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => router.push("/admin/kelola-guru")}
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
