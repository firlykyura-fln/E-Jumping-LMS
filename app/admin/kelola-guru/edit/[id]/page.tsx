"use client";

import { useEffect, useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import MapelPicker from "@/components/admin/MapelPicker";


export default function EditGuruPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [mapel, setMapel] = useState<string[]>([]);
  const [maxKelas, setMaxKelas] = useState("6");
  const [jumlahKelas, setJumlahKelas] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/admin/guru/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setName(data.name);
        setUsername(data.username);
        setMapel(Array.isArray(data.mapel) ? data.mapel : []);
        setMaxKelas(String(data.maxKelas ?? 6));
        setJumlahKelas(data.jumlahKelas ?? 0);
      });
  }, [id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch(`/api/admin/guru/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, username, password, mapel, maxKelas }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message || "Gagal memperbarui guru");
      return;
    }

    router.push("/admin/kelola-guru");
  }

  return (
    <div>
      <Topbar title="Edit Data Guru" />
      <div className="p-8 flex justify-center">
        <div className="lms-card max-w-md w-full p-6">
          <div className="flex justify-between items-center mb-5">
            <p className="lms-panel-title">Ubah Detail Guru</p>
            <span className="text-[10px] text-gray-500 uppercase">Edit Data</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label className="lms-label">Nama Lengkap Guru</label>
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

            <MapelPicker value={mapel} onChange={setMapel} />

            <div>
              <label className="lms-label">Maksimal Kelas yang Diajar</label>
              <input
                type="number"
                min={Math.max(1, jumlahKelas)}
                max={30}
                required
                value={maxKelas}
                onChange={(e) => setMaxKelas(e.target.value)}
                className="lms-input"
              />
              <p className="text-[10px] text-gray-500 mt-1">
                Saat ini mengajar {jumlahKelas} kelas. Batas tidak boleh di bawah itu.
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
