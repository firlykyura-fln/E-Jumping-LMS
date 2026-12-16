"use client";

import { useEffect, useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

export default function EditSiswaGuruPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [namaKelas, setNamaKelas] = useState("");
  const [catatan, setCatatan] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/guru/siswa/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setName(data.siswa.name);
        setUsername(data.siswa.username);
        setNamaKelas(data.kelas.namaKelas);
      });
  }, [id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch(`/api/guru/siswa/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, username, catatan }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message || "Gagal memperbarui data siswa");
      return;
    }

    router.push("/guru/kelola-kelas");
  }

  return (
    <div>
      <Topbar title="Edit Siswa" />
      <div className="p-8 flex justify-center">
        <div className="lms-card max-w-lg w-full p-6">
          <div className="flex justify-between items-center mb-1">
            <p className="lms-panel-title">Perbarui Data Siswa</p>
          </div>
          <p className="text-[11px] text-gray-500 mb-5">
            Ubah informasi Andi Saputra. Perubahan data akan otomatis diterapkan dengan konfirmasi kelas.
          </p>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="lms-label">Nama Lengkap</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="lms-input"
                />
              </div>
              <div>
                <label className="lms-label">NIS (Nomor Induk)</label>
                <input
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="lms-input"
                />
              </div>
            </div>

            <div>
              <label className="lms-label">Kelas</label>
              <input
                value={namaKelas}
                disabled
                className="lms-input opacity-60 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="lms-label">Catatan Perubahan</label>
              <textarea
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Perubahan nama atau status akan tersimpan di histori data. Isi jika ada keterangan tambahan untuk perubahan data ini."
                rows={3}
                className="lms-input resize-none"
              />
            </div>

            {error && <p className="text-danger text-xs">{error}</p>}

            <div className="flex gap-3 pt-2 justify-end">
              <button
                type="button"
                onClick={() => router.push("/guru/kelola-kelas")}
                className="btn-outline-danger"
              >
                Batal
              </button>
              <button type="submit" disabled={loading} className="btn-accent">
                {loading ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
