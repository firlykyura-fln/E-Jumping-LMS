"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

export default function TambahAdminPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/admin/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, username, password }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.message || "Gagal menambah admin");
      return;
    }

    router.push("/admin/kelola-admin");
  }

  return (
    <div>
      <Topbar title="Tambah Data Admin" />
      <div className="p-8 flex justify-center">
        <div className="lms-card max-w-md w-full p-8">
          <div className="flex justify-between items-center mb-7">
            <p className="lms-panel-title">Tambah Admin Baru</p>
            <span className="text-[10px] text-gray-500 uppercase">Form Data</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label className="lms-label">Nama Lengkap Admin</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masukkan nama lengkap..."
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
                autoComplete="off"
              />
            </div>

            <div>
              <label className="lms-label">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="lms-input"
                autoComplete="new-password"
              />
            </div>

            <p className="text-[11px] text-gray-500 leading-relaxed">
              Admin baru punya akses penuh ke seluruh data sekolah. Setiap perubahan yang
              dilakukannya tercatat di Riwayat Aktivitas.
            </p>

            {error && <p className="text-danger text-xs">{error}</p>}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => router.push("/admin/kelola-admin")}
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
