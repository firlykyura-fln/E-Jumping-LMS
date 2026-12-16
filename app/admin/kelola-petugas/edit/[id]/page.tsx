"use client";

import { useEffect, useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

const jabatanOptions = ["Kepala Sekolah", "Kurikulum"];

export default function EditPetugasPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [jabatan, setJabatan] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/admin/petugas/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setName(data.name);
        setUsername(data.username);
        setJabatan(data.jabatan || "");
      });
  }, [id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch(`/api/admin/petugas/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, username, password, jabatan }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message || "Gagal memperbarui petugas");
      return;
    }

    router.push("/admin/kelola-petugas");
  }

  return (
    <div>
      <Topbar title="Edit Data Petugas" />
      <div className="p-8 flex justify-center">
        <div className="lms-card max-w-md w-full p-6">
          <div className="flex justify-between items-center mb-5">
            <p className="lms-panel-title">Ubah Detail Petugas</p>
            <span className="text-[10px] text-gray-500 uppercase">Edit Data</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label className="lms-label">Nama Lengkap Petugas</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="lms-input"
              />
            </div>

            <div>
              <label className="lms-label">Username</label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="lms-input"
              />
            </div>

            <div>
              <label className="lms-label">
                Password Baru (kosongkan jika tidak diubah)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="********"
                className="lms-input"
              />
            </div>

            <div>
              <label className="lms-label">Jabatan / Bidang Kerja</label>
              <select
                value={jabatan}
                onChange={(e) => setJabatan(e.target.value)}
                className="lms-select"
              >
                <option value="">Pilih Jabatan</option>
                {jabatan && !jabatanOptions.includes(jabatan) && (
                  <option value={jabatan}>{jabatan} (lama)</option>
                )}
                {jabatanOptions.map((j) => (
                  <option key={j} value={j}>
                    {j}
                  </option>
                ))}
              </select>
            </div>

            {error && <p className="text-danger text-xs">{error}</p>}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => router.push("/admin/kelola-petugas")}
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
