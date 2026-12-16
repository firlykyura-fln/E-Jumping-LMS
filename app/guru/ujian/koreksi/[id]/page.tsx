"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import { useKategori } from "@/components/guru/useKategori";

interface Peserta {
  hasilId: string;
  nama: string;
  username: string;
  skor: number;
  perluKoreksi: boolean;
}
interface Data {
  judul: string;
  kelas: string;
  jumlahEssay: number;
  peserta: Peserta[];
}

export default function KoreksiUjianPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { base, listPath, label } = useKategori();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/guru/ujian/${id}/koreksi`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) setError(d.message || "Gagal memuat data");
        else setData(d);
      })
      .catch(() => setError("Gagal memuat data"));
  }, [id]);

  const menunggu = data?.peserta.filter((p) => p.perluKoreksi).length ?? 0;

  return (
    <div>
      <Topbar title={`Koreksi ${label} - ${data?.judul ?? ""}`} />
      <div className="p-8">
        <div className="flex items-center justify-between mb-4">
          <p className="lms-panel-title">
            Hasil Siswa {data ? `• ${data.kelas}` : ""}
            {data && data.jumlahEssay > 0 && (
              <span className="ml-3 text-[10px] text-amber-300 normal-case font-semibold">{menunggu} siswa menunggu koreksi essay</span>
            )}
          </p>
          <button onClick={() => router.push(listPath)} className="btn-outline-danger !border-gray-600 !text-gray-300">
            Kembali
          </button>
        </div>

        <div className="lms-card p-7">
          {error && <p className="text-danger text-sm">{error}</p>}
          {data && data.jumlahEssay === 0 && (
            <p className="text-xs text-gray-500 mb-4">{label} ini tidak punya soal essay, jadi nilai PG dihitung otomatis.</p>
          )}
          <table className="lms-table">
            <thead>
              <tr>
                <th className="w-10">No</th>
                <th>Nama Siswa</th>
                <th>Username</th>
                <th>Skor</th>
                <th>Status</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {!data && !error && (
                <tr>
                  <td colSpan={6}>Memuat data...</td>
                </tr>
              )}
              {data && data.peserta.length === 0 && (
                <tr>
                  <td colSpan={6}>Belum ada siswa yang menyelesaikan {label.toLowerCase()} ini.</td>
                </tr>
              )}
              {data?.peserta.map((p, i) => (
                <tr key={p.hasilId}>
                  <td>{i + 1}</td>
                  <td className="text-ink font-semibold">{p.nama}</td>
                  <td>{p.username}</td>
                  <td>{p.skor}</td>
                  <td>
                    {p.perluKoreksi ? (
                      <span className="text-[10px] font-bold uppercase px-2 py-1 rounded-sm border border-amber-400 text-amber-300">Perlu Koreksi</span>
                    ) : (
                      <span className="text-[10px] font-bold uppercase px-2 py-1 rounded-sm border border-green-500 text-green-400">Final</span>
                    )}
                  </td>
                  <td className="text-right">
                    <div className="inline-flex gap-2 justify-end">
                      <button
                        onClick={() => router.push(`${base}/jawaban/${id}/${p.hasilId}`)}
                        className="btn-outline-danger !border-gray-600 !text-gray-300"
                      >
                        Lihat Jawaban
                      </button>
                      {data.jumlahEssay > 0 && (
                        <button
                          onClick={() => router.push(`${base}/koreksi/${id}/${p.hasilId}`)}
                          className="btn-accent-solid-sm"
                        >
                          {p.perluKoreksi ? "Nilai Essay" : "Lihat / Ubah"}
                        </button>
                      )}
                    </div>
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
