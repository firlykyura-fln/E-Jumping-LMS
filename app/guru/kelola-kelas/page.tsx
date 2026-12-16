"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

interface SiswaItem {
  _id: string;
  name: string;
  username: string;
}

interface KelasData {
  _id: string;
  namaKelas: string;
  waliKelas: string;
  isWali: boolean;
  jumlahSiswa: number;
  siswaList: SiswaItem[];
}

export default function GuruKelolaKelasPage() {
  const router = useRouter();
  const [kelasList, setKelasList] = useState<KelasData[]>([]);
  const [kelasId, setKelasId] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/guru/kelas")
      .then((res) => res.json())
      .then((data) => {
        const list: KelasData[] = Array.isArray(data) ? data : [];
        setKelasList(list);
        if (list.length > 0) setKelasId(list[0]._id);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <Topbar title="Kelola Kelas" />
        <div className="p-8 text-gray-500">Memuat data...</div>
      </div>
    );
  }

  if (kelasList.length === 0) {
    return (
      <div>
        <Topbar title="Kelola Kelas" />
        <div className="p-8">
          <div className="lms-card p-8 text-center text-gray-500">
            Kamu belum ditugaskan di kelas manapun (sebagai wali kelas maupun guru pengajar).
          </div>
        </div>
      </div>
    );
  }

  const kelas = kelasList.find((k) => k._id === kelasId) ?? kelasList[0];

  return (
    <div>
      <Topbar title={`Kelola Kelas - ${kelas.namaKelas}`} />
      <div className="p-8">
        {kelasList.length > 1 && (
          <div className="mb-4 max-w-xs">
            <label className="lms-label">Pilih Kelas</label>
            <select
              value={kelas._id}
              onChange={(e) => setKelasId(e.target.value)}
              className="lms-select"
            >
              {kelasList.map((k) => (
                <option key={k._id} value={k._id}>
                  {k.namaKelas} ({k.jumlahSiswa} siswa)
                  {k.isWali ? " - wali kelas" : " - pengajar"}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="grid grid-cols-3 gap-6 mb-4">
          <div className="lms-card p-5">
            <p className="text-[10px] uppercase text-gray-500 tracking-wide">Nama Kelas</p>
            <p className="text-accent font-bold mt-1">{kelas.namaKelas}</p>
          </div>
          <div className="lms-card p-5">
            <p className="text-[10px] uppercase text-gray-500 tracking-wide">Wali Kelas</p>
            <p className="text-accent font-bold mt-1">{kelas.waliKelas}</p>
          </div>
          <div className="lms-card p-5">
            <p className="text-[10px] uppercase text-gray-500 tracking-wide">Jumlah Siswa</p>
            <p className="text-accent font-bold mt-1">{kelas.jumlahSiswa} Siswa</p>
          </div>
        </div>

        <div className="lms-card p-7">
          <p className="lms-panel-title mb-6">Data Keanggotaan Siswa Kelas</p>
          <table className="lms-table">
            <thead>
              <tr>
                <th className="w-10">No</th>
                <th>Nama Lengkap Siswa</th>
                <th>NIS/Nomor Induk</th>
                <th>Status</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {kelas.siswaList.length === 0 && (
                <tr>
                  <td colSpan={5}>Belum ada siswa di kelas ini.</td>
                </tr>
              )}
              {kelas.siswaList.map((s, i) => (
                <tr key={s._id}>
                  <td>{i + 1}</td>
                  <td className="text-ink font-semibold">{s.name}</td>
                  <td>{s.username}</td>
                  <td>
                    <span className="bg-accent text-black text-[10px] font-bold uppercase px-2 py-1 rounded-sm">
                      Aktif
                    </span>
                  </td>
                  <td className="text-right space-x-2">
                    <button
                      onClick={() => router.push(`/guru/kelola-kelas/detail/${s._id}`)}
                      className="btn-accent-solid-sm"
                    >
                      Lihat
                    </button>
                    {kelas.isWali && (
                      <>
                        <button
                          onClick={() => router.push(`/guru/kelola-kelas/edit/${s._id}`)}
                          className="btn-accent-solid-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => router.push(`/guru/kelola-kelas/hapus/${s._id}`)}
                          className="btn-danger-solid"
                        >
                          Hapus
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
