"use client";

import { useEffect, useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

interface KelasItem {
  _id: string;
  namaKelas: string;
}

export default function EditSiswaPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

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

    fetch(`/api/admin/siswa/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setName(data.name);
        setUsername(data.username);
        setKelas(data.kelas || "");
      });
  }, [id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch(`/api/admin/siswa/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, username, password, kelas }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message || "Gagal memperbarui siswa");
      return;
    }

    router.push("/admin/kelola-siswa");
  }

  return (
    <div>
      <Topbar title="Edit Data Siswa" />
      <div className="p-8 flex justify-center">
        <div className="lms-card max-w-md w-full p-6">
          <div className="flex justify-between items-center mb-5">
            <p className="lms-panel-title">Ubah Detail Siswa</p>
            <span className="text-[10px] text-gray-500 uppercase">Edit Data</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label className="lms-label">Nama Lengkap Siswa</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="lms-input"
              />
            </div>

            <div>
              <label className="lms-label">Username / NIS Siswa</label>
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
