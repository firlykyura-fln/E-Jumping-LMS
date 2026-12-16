"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import { useKelasOptions } from "@/components/admin/useKelasOptions";

export default function TambahKelasPage() {
  const router = useRouter();
  const { guruList, waliTerpakai, gagal } = useKelasOptions();
  const [kapasitas, setKapasitas] = useState("36");
  const jumlahSiswa: number | null = null;
  const [namaKelas, setNamaKelas] = useState("");
  const [waliKelas, setWaliKelas] = useState("");
  const [guruPengajar, setGuruPengajar] = useState<string[]>([]);
  const [tahunAjaran, setTahunAjaran] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function toggleGuruPengajar(id: string) {
    setGuruPengajar((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/admin/kelas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ namaKelas, waliKelas, guruPengajar, tahunAjaran, kapasitas }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message || "Gagal menambah kelas");
      return;
    }

    router.push("/admin/kelola-kelas");
  }

  return (
    <div>
      <Topbar title="Tambah Data Kelas" />
      <div className="p-8">
        <div className="lms-card max-w-md p-6">
          <div className="flex justify-between items-center mb-5">
            <p className="lms-panel-title">Tambah Kelas Baru</p>
            <span className="text-[10px] text-gray-500 uppercase">Form Data</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label className="lms-label">Nama Kelas</label>
              <input
                required
                value={namaKelas}
                onChange={(e) => setNamaKelas(e.target.value)}
                placeholder="Contoh: 10 IPA 1"
                className="lms-input"
              />
            </div>

            <div>
              <label className="lms-label">Wali Kelas</label>
              <select
                value={waliKelas}
                onChange={(e) => setWaliKelas(e.target.value)}
                className="lms-select"
              >
                <option value="">Pilih Wali Kelas</option>
                {guruList.map((g) => (
                  <option key={g._id} value={g._id} disabled={!!waliTerpakai[g._id]}>
                    {g.name}
                    {waliTerpakai[g._id] ? ` (wali kelas ${waliTerpakai[g._id]})` : ""}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-gray-500 mt-1">
                Satu guru hanya boleh menjadi wali satu kelas.
              </p>
            </div>

            <div>
              <label className="lms-label">Guru Pengajar</label>
              <div className="border border-border1 rounded-sm p-3 max-h-40 overflow-y-auto space-y-2">
                {guruList.length === 0 && (
                  <p className="text-xs text-gray-500">Belum ada data guru.</p>
                )}
                {guruList.map((g) => {
                  const aktif = guruPengajar.includes(g._id);
                  const penuh = !aktif && g.jumlahKelas >= g.maxKelas && !([] as string[]).includes(g._id);
                  return (
                    <label
                      key={g._id}
                      className={`flex items-center gap-2 text-sm ${
                        penuh ? "text-gray-600" : "text-gray-200"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={aktif}
                        disabled={penuh}
                        onChange={() => toggleGuruPengajar(g._id)}
                      />
                      {g.name}
                      <span className="text-[10px] text-gray-500">
                        ({g.jumlahKelas}/{g.maxKelas} kelas{penuh ? " – penuh" : ""})
                      </span>
                    </label>
                  );
                })}
              </div>
              <p className="text-[10px] text-gray-500 mt-1">
                Guru yang mengajar di kelas ini (tugas, ujian, proyek, nilai). Tidak harus wali kelas.
                Guru yang sudah mencapai batas kelasnya tidak bisa dipilih.
              </p>
            </div>

            <div>
              <label className="lms-label">Kapasitas Siswa</label>
              <input
                type="number"
                min={1}
                max={100}
                required
                value={kapasitas}
                onChange={(e) => setKapasitas(e.target.value)}
                className="lms-input"
              />
              <p className="text-[10px] text-gray-500 mt-1">
                Jumlah maksimal siswa di kelas ini{jumlahSiswa !== null ? ` (saat ini ${jumlahSiswa} siswa)` : ""}.
                Kelas yang penuh tidak bisa menerima siswa baru, termasuk lewat impor Excel.
              </p>
            </div>
            <div>
              <label className="lms-label">Tahun Ajaran</label>
              <input
                value={tahunAjaran}
                onChange={(e) => setTahunAjaran(e.target.value)}
                placeholder="Contoh: 2025/2026"
                className="lms-input"
              />
            </div>

            {(error || gagal) && <p className="text-danger text-xs">{error || gagal}</p>}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => router.push("/admin/kelola-kelas")}
                className="btn-outline-danger"
              >
                Batal
              </button>
              <button type="submit" disabled={loading} className="btn-accent">
                {loading ? "Menyimpan..." : "Simpan Kelas"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
