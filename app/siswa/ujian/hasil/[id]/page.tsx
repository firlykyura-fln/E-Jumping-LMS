"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import { useKategoriSiswa } from "@/components/siswa/useKategoriSiswa";
import { Loading } from "@/components/siswa/ui";

interface Status {
  judul: string;
  mapel: string;
  total: number;
  mulaiAt: string;
  selesaiAt: string;
  durasiMenit: number;
  statusNilai: "Menunggu Penilaian" | "Sudah Dinilai";
}

function waktu(d: string) {
  return new Date(d).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Halaman status pengerjaan. Siswa tidak melihat nilai, hanya status penilaiannya. */
export default function StatusUjianPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { base, label } = useKategoriSiswa();
  const [data, setData] = useState<Status | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/siswa/ujian/${id}/hasil`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) setError(d.message || "Gagal memuat status");
        else setData(d);
      })
      .catch(() => setError("Gagal memuat status"));
  }, [id]);

  if (error) {
    return (
      <div>
        <Topbar title={`Status ${label}`} />
        <div className="p-8">
          <p className="text-danger text-sm mb-4">{error}</p>
          <button onClick={() => router.push(base)} className="btn-accent">
            Kembali ke Daftar {label}
          </button>
        </div>
      </div>
    );
  }
  if (!data) {
    return (
      <div>
        <Topbar title={`Status ${label}`} />
        <Loading />
      </div>
    );
  }

  const dinilai = data.statusNilai === "Sudah Dinilai";

  return (
    <div>
      <Topbar title={`Status ${label}`} />
      <div className="p-8">
        <div className="bg-panel border border-accent rounded-md p-6 max-w-2xl">
          <p className="text-[10px] font-bold uppercase text-accent">{label} sudah dikumpulkan</p>
          <h2 className="text-2xl font-extrabold text-ink uppercase mt-1">{data.judul}</h2>

          <div className="grid grid-cols-3 gap-6 mt-4 pb-4 border-b border-border1">
            <div>
              <p className="text-[9px] uppercase text-gray-500">Mata Pelajaran</p>
              <p className="text-xs font-bold text-ink mt-1">{data.mapel}</p>
            </div>
            <div>
              <p className="text-[9px] uppercase text-gray-500">Jumlah Soal</p>
              <p className="text-xs font-bold text-ink mt-1">{data.total}</p>
            </div>
            <div>
              <p className="text-[9px] uppercase text-gray-500">Durasi Pengerjaan</p>
              <p className="text-xs font-bold text-ink mt-1">{data.durasiMenit} Menit</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mt-4 pb-4 border-b border-border1">
            <div>
              <p className="text-[9px] uppercase text-gray-500">Mulai</p>
              <p className="text-xs font-bold text-ink mt-1">{waktu(data.mulaiAt)}</p>
            </div>
            <div>
              <p className="text-[9px] uppercase text-gray-500">Selesai</p>
              <p className="text-xs font-bold text-ink mt-1">{waktu(data.selesaiAt)}</p>
            </div>
          </div>

          <div className="mt-4">
            <p className="text-[9px] uppercase text-gray-500 mb-2">Status Penilaian</p>
            <span
              className={`inline-block text-[10px] font-bold uppercase px-3 py-1.5 rounded-sm border ${
                dinilai
                  ? "border-accent text-accent bg-accent/10"
                  : "border-amber-400 text-amber-300 bg-amber-400/10"
              }`}
            >
              {data.statusNilai}
            </span>
            <p className="text-xs text-gray-400 mt-3">
              {dinilai
                ? `${label} ini sudah dinilai. Nilai tidak ditampilkan di akun siswa.`
                : `Jawaban essay masih dikoreksi guru.`}
            </p>
          </div>

          <button
            onClick={() => router.push(base)}
            className="mt-5 border border-gray-600 bg-panel2 text-ink hover:border-accent hover:text-accent text-[11px] font-bold uppercase px-4 py-2 rounded-sm"
          >
            Kembali ke Daftar {label}
          </button>
        </div>
      </div>
    </div>
  );
}
