"use client";

import { useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import JadwalGrid, { JadwalRow } from "@/components/JadwalGrid";

export default function SiswaJadwalPage() {
  const [jadwal, setJadwal] = useState<JadwalRow[]>([]);
  const [kelas, setKelas] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/siswa/jadwal")
      .then((r) => r.json())
      .then((d) => {
        setJadwal(Array.isArray(d?.jadwal) ? d.jadwal : []);
        setKelas(d?.kelas ?? null);
      })
      .catch(() => setJadwal([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <Topbar title="Jadwal Pelajaran" />
      <div className="p-8 space-y-6">
        {loading ? (
          <p className="text-sm text-gray-500">Memuat jadwal...</p>
        ) : (
          <>
            <p className="text-sm text-gray-400">
              {kelas ? `Kelas ${kelas}` : "Kamu belum terdaftar di kelas mana pun."}
            </p>
            <JadwalGrid items={jadwal} showGuru emptyText="Tidak ada pelajaran." />
          </>
        )}
      </div>
    </div>
  );
}
