"use client";

import { useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import JadwalGrid, { JadwalRow } from "@/components/JadwalGrid";

type Mode = "kelas" | "guru";

/** Jadwal per kelas / per guru untuk Kurikulum & Kepala Sekolah (hanya baca). */
export default function JadwalPetugas() {
  const [mode, setMode] = useState<Mode>("kelas");
  const [id, setId] = useState("");
  const [kelas, setKelas] = useState<{ _id: string; namaKelas: string }[]>([]);
  const [guru, setGuru] = useState<{ _id: string; name: string }[]>([]);
  const [jadwal, setJadwal] = useState<JadwalRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    setLoading(true);
    setGagal(false);
    const q = id ? `?${mode}=${id}` : "";
    fetch(`/api/petugas/jadwal${q}`)
      .then((r) => r.json())
      .then((d) => {
        if (!Array.isArray(d?.jadwal)) throw new Error("bad");
        setJadwal(d.jadwal);
        setKelas(Array.isArray(d.kelas) ? d.kelas : []);
        setGuru(Array.isArray(d.guru) ? d.guru : []);
      })
      .catch(() => setGagal(true))
      .finally(() => setLoading(false));
  }, [mode, id]);

  return (
    <div>
      <Topbar title="Lihat Jadwal" />
      <div className="p-8 space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex border border-border1 rounded-sm overflow-hidden">
            {(["kelas", "guru"] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setId("");
                }}
                className={`px-4 py-2 text-xs font-bold uppercase ${
                  mode === m ? "bg-accent text-black" : "bg-panel2 text-gray-300 hover:text-accent"
                }`}
              >
                Per {m === "kelas" ? "Kelas" : "Guru"}
              </button>
            ))}
          </div>
          <select value={id} onChange={(e) => setId(e.target.value)} className="lms-select max-w-xs">
            <option value="">{mode === "kelas" ? "Pilih kelas" : "Pilih guru"}</option>
            {mode === "kelas"
              ? kelas.map((k) => (
                  <option key={k._id} value={k._id}>
                    {k.namaKelas}
                  </option>
                ))
              : guru.map((g) => (
                  <option key={g._id} value={g._id}>
                    {g.name}
                  </option>
                ))}
          </select>
        </div>

        {gagal ? (
          <p className="text-sm text-danger">Gagal memuat jadwal. Coba muat ulang halaman.</p>
        ) : !id ? (
          <p className="text-sm text-gray-500">
            Pilih {mode === "kelas" ? "kelas" : "guru"} untuk melihat jadwalnya.
          </p>
        ) : loading ? (
          <p className="text-sm text-gray-500">Memuat jadwal...</p>
        ) : (
          <JadwalGrid items={jadwal} showKelas={mode === "guru"} showGuru={mode === "kelas"} />
        )}
      </div>
    </div>
  );
}
