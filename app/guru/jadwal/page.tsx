"use client";

import { useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import JadwalGrid, { JadwalRow } from "@/components/JadwalGrid";

interface Data {
  jadwal: JadwalRow[];
  mapel: { _id: string; nama: string }[];
  jumlahKelas: number;
  maxKelas: number;
}

export default function GuruJadwalPage() {
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/guru/jadwal")
      .then((r) => r.json())
      .then((d) => setData(Array.isArray(d?.jadwal) ? d : null))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <Topbar title="Jadwal Mengajar" />
      <div className="p-8 space-y-6">
        {loading && <p className="text-sm text-gray-500">Memuat jadwal...</p>}
        {!loading && !data && (
          <p className="text-sm text-danger">Gagal memuat jadwal. Coba muat ulang halaman.</p>
        )}
        {data && (
          <>
            <div className="flex flex-wrap gap-4">
              <div className="lms-card px-5 py-3">
                <p className="text-[10px] uppercase tracking-wider text-gray-500">Mata Pelajaran</p>
                <p className="text-ink font-semibold text-sm mt-1">
                  {data.mapel.length ? data.mapel.map((m) => m.nama).join(", ") : "Belum diatur admin"}
                </p>
              </div>
              <div className="lms-card px-5 py-3">
                <p className="text-[10px] uppercase tracking-wider text-gray-500">Kelas Diajar</p>
                <p className="text-ink font-semibold text-sm mt-1">
                  {data.jumlahKelas} dari {data.maxKelas}
                </p>
              </div>
              <div className="lms-card px-5 py-3">
                <p className="text-[10px] uppercase tracking-wider text-gray-500">Total Jam Pelajaran</p>
                <p className="text-ink font-semibold text-sm mt-1">{data.jadwal.length} sesi / minggu</p>
              </div>
            </div>
            <JadwalGrid
              items={data.jadwal}
              showKelas
              showGuru={false}
              emptyText="Tidak ada jadwal."
            />
          </>
        )}
      </div>
    </div>
  );
}
