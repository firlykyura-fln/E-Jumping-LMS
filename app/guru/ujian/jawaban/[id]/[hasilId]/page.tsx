"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import { useKategori } from "@/components/guru/useKategori";

interface Pilihan {
  label: string;
  teks: string;
}
interface SoalPG {
  no: number;
  tipe: "pg";
  pertanyaan: string;
  pilihan: Pilihan[];
  jawabanSiswa: string;
  jawabanBenar: string;
  benar: boolean;
}
interface SoalEssay {
  no: number;
  tipe: "essay";
  pertanyaan: string;
  jawabanSiswa: string;
  nilai: number | null;
}
interface Data {
  judul: string;
  nama: string;
  username: string;
  skor: number;
  total: number;
  benar: number;
  salah: number;
  kosong: number;
  perluKoreksi: boolean;
  mulaiAt?: string;
  selesaiAt?: string;
  durasiMenit: number;
  soal: (SoalPG | SoalEssay)[];
}

function fmtWaktu(d?: string) {
  if (!d) return "-";
  return new Date(d).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}

export default function LihatJawabanPage() {
  const { id, hasilId } = useParams<{ id: string; hasilId: string }>();
  const router = useRouter();
  const { base, label } = useKategori();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/guru/ujian/${id}/koreksi/${hasilId}/jawaban`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) setError(d.message || "Gagal memuat data");
        else setData(d);
      })
      .catch(() => setError("Gagal memuat data"));
  }, [id, hasilId]);

  const kembali = () => router.push(`${base}/koreksi/${id}`);

  return (
    <div>
      <Topbar title={`Jawaban ${label} - ${data?.nama ?? ""}`} />
      <div className="p-8 space-y-6">
        <button onClick={kembali} className="lms-back">
          &larr; Kembali ke Hasil Siswa
        </button>

        {error && !data && <p className="text-danger text-sm">{error}</p>}
        {!data && !error && <p className="text-gray-500 text-sm">Memuat data...</p>}

        {data && (
          <>
            <div className="lms-card p-5 flex flex-wrap items-center gap-8">
              <div>
                <p className="text-[9px] uppercase text-gray-500">Siswa</p>
                <p className="text-sm font-bold text-ink">
                  {data.nama} <span className="text-gray-500 font-normal">({data.username})</span>
                </p>
              </div>
              <div>
                <p className="text-[9px] uppercase text-gray-500">{label}</p>
                <p className="text-sm font-bold text-ink">{data.judul}</p>
              </div>
              <div>
                <p className="text-[9px] uppercase text-gray-500">Skor</p>
                <p className="text-sm font-bold text-accent">
                  {data.skor}
                  {data.perluKoreksi && (
                    <span className="ml-2 text-[10px] text-amber-300 font-semibold">sementara, essay belum dinilai</span>
                  )}
                </p>
              </div>
              <div>
                <p className="text-[9px] uppercase text-gray-500">Benar / Salah / Kosong</p>
                <p className="text-sm font-bold text-ink">
                  {data.benar} / {data.salah} / {data.kosong}
                </p>
              </div>
              <div>
                <p className="text-[9px] uppercase text-gray-500">Waktu Pengerjaan</p>
                <p className="text-sm font-bold text-ink">
                  {data.durasiMenit} menit
                  <span className="text-gray-500 font-normal text-[11px]"> · selesai {fmtWaktu(data.selesaiAt)}</span>
                </p>
              </div>
            </div>

            {data.soal.map((s) =>
              s.tipe === "pg" ? (
                <div key={s.no} className="lms-card p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-accent font-semibold text-sm">Soal {s.no} (Pilihan Ganda)</p>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-1 rounded-sm border ${
                        s.jawabanSiswa === ""
                          ? "border-gray-500 text-gray-400"
                          : s.benar
                          ? "border-green-500 text-green-400"
                          : "border-red-500 text-red-400"
                      }`}
                    >
                      {s.jawabanSiswa === "" ? "Kosong" : s.benar ? "Benar" : "Salah"}
                    </span>
                  </div>
                  <p className="text-sm text-gray-200 whitespace-pre-wrap">{s.pertanyaan}</p>
                  <ul className="space-y-2">
                    {s.pilihan.map((p) => {
                      const dipilih = p.label === s.jawabanSiswa;
                      const kunci = p.label === s.jawabanBenar;
                      const cls = kunci
                        ? "border-green-500 bg-green-500/10"
                        : dipilih
                        ? "border-red-500 bg-red-500/10"
                        : "border-border1";
                      return (
                        <li key={p.label} className={`flex items-start gap-3 border rounded-sm px-4 py-2 text-sm ${cls}`}>
                          <span className="font-bold text-gray-300 w-5">{p.label}.</span>
                          <span className="flex-1 text-gray-100">{p.teks}</span>
                          {dipilih && <span className="text-[10px] uppercase text-gray-300">Jawaban siswa</span>}
                          {kunci && <span className="text-[10px] uppercase text-green-400">Kunci</span>}
                        </li>
                      );
                    })}
                  </ul>
                  {s.jawabanSiswa === "" && (
                    <p className="text-xs text-gray-500 italic">Siswa tidak menjawab soal ini.</p>
                  )}
                </div>
              ) : (
                <div key={s.no} className="lms-card p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-accent font-semibold text-sm">Soal {s.no} (Essay)</p>
                    <span className="text-[10px] font-bold uppercase px-2 py-1 rounded-sm border border-border1 text-gray-300">
                      {s.jawabanSiswa.trim() === ""
                        ? "Kosong"
                        : s.nilai === null
                        ? "Belum dinilai"
                        : `Nilai ${s.nilai}`}
                    </span>
                  </div>
                  <p className="text-sm text-gray-200 whitespace-pre-wrap">{s.pertanyaan}</p>
                  <div className="bg-panel2 border border-border1 rounded-sm p-4">
                    <p className="text-[9px] uppercase text-gray-500 mb-1">Jawaban Siswa</p>
                    {s.jawabanSiswa.trim() ? (
                      <p className="text-sm text-gray-100 whitespace-pre-wrap leading-relaxed">{s.jawabanSiswa}</p>
                    ) : (
                      <p className="text-sm text-gray-500 italic">Tidak dijawab</p>
                    )}
                  </div>
                </div>
              )
            )}
          </>
        )}
      </div>
    </div>
  );
}
