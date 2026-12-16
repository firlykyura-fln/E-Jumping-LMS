"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

interface SiswaDetail {
  name: string;
  username: string;
}

export default function HapusSiswaPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [siswa, setSiswa] = useState<SiswaDetail | null>(null);
  const [namaKelas, setNamaKelas] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/guru/siswa/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setSiswa(data.siswa);
        setNamaKelas(data.kelas.namaKelas);
      });
  }, [id]);

  async function handleDelete() {
    setLoading(true);
    setError("");
    const res = await fetch(`/api/guru/siswa/${id}`, { method: "DELETE" });
    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message || "Gagal menghapus siswa");
      return;
    }

    router.push("/guru/kelola-kelas");
  }

  if (!siswa) {
    return (
      <div>
        <Topbar title="Hapus Siswa" />
        <div className="p-8 text-gray-500">Memuat data...</div>
      </div>
    );
  }

  return (
    <div>
      <Topbar title="Hapus Siswa" />
      <div className="p-8 flex justify-center">
        <div className="max-w-md w-full border-2 border-danger rounded-md p-6 bg-panel">
          <div className="flex items-center gap-2 text-danger font-bold uppercase text-xs mb-4">
            <span>&#9888;</span> Tindakan ini permanen
          </div>
          <p className="text-gray-100 font-bold text-lg mb-1">
            Hapus {siswa.name}?
          </p>
          <p className="text-gray-500 text-xs mb-5">
            {siswa.name} akan dihapus dari keanggotaan kelas {namaKelas}. Data
            nilai, tugas, dan pengumpulan tidak akan ditampilkan lagi pada daftar
            aktif. Tindakan ini tidak dapat dibatalkan.
          </p>

          <div className="space-y-2 text-sm mb-5">
            <div className="flex justify-between border-b border-border1 pb-2">
              <span className="text-gray-500">Nama Siswa</span>
              <span className="text-gray-200">{siswa.name}</span>
            </div>
            <div className="flex justify-between border-b border-border1 pb-2">
              <span className="text-gray-500">NIS</span>
              <span className="text-gray-200">{siswa.username}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Kelas/Status</span>
              <span className="text-gray-200">{namaKelas} - Aktif</span>
            </div>
          </div>

          <p className="text-[10px] text-gray-500 mb-5">
            &#9888; Pastikan Anda telah memverifikasi identitas siswa sebelum
            melanjutkan.
          </p>

          {error && <p className="text-danger text-xs mb-3">{error}</p>}

          <div className="flex gap-3 justify-end">
            <button
              onClick={() => router.push("/guru/kelola-kelas")}
              className="btn-outline-danger"
            >
              Batal
            </button>
            <button
              onClick={handleDelete}
              disabled={loading}
              className="btn-danger-solid px-5 py-2"
            >
              {loading ? "Menghapus..." : "Hapus Siswa"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
