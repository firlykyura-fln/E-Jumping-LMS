"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import { useKategori } from "@/components/guru/useKategori";

interface Pilihan {
  label: string;
  teks: string;
}

interface SoalItem {
  _id: string;
  tipe?: "pg" | "essay";
  pertanyaan: string;
  pilihan: Pilihan[];
  jawabanBenar: string;
}

interface UjianData {
  judul: string;
}

export default function SoalUjianViewPage() {
  const router = useRouter();
  const { base, label } = useKategori();
  const params = useParams();
  const id = params?.id as string;

  const [ujian, setUjian] = useState<UjianData | null>(null);
  const [soalList, setSoalList] = useState<SoalItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/guru/ujian/${id}/soal`)
      .then((res) => res.json())
      .then((data) => {
        setUjian(data.ujian);
        setSoalList(data.soalList);
      })
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div>
      <Topbar title={`Soal ${label} - ${ujian?.judul ?? ""}`} />
      <div className="p-8">
        <div className="flex items-center justify-between mb-4">
          <p className="lms-panel-title">
            Daftar Soal {ujian?.judul} (Read-Only View)
          </p>
          <button
            onClick={() => router.push(`${base}/edit-soal/${id}`)}
            className="btn-accent"
          >
            Edit Soal
          </button>
        </div>

        <div className="lms-card p-7 space-y-7">
          {loading && <p className="text-gray-500">Memuat data...</p>}
          {!loading && soalList.length === 0 && (
            <p className="text-gray-500">
              Belum ada soal untuk {label.toLowerCase()} ini. Klik &quot;Edit Soal&quot; untuk mulai menambahkan.
            </p>
          )}
          {soalList.map((s, i) => (
            <div key={s._id} className="border-b border-border1 pb-4 last:border-0">
              <p className="text-accent font-semibold text-sm mb-2">
                Soal {i + 1}{" "}
                <span className="ml-1 text-[9px] border border-border1 rounded-sm px-2 py-0.5 text-gray-400">
                  {s.tipe === "essay" ? "ESSAY" : "PILIHAN GANDA"}
                </span>
              </p>
              <p className="text-gray-300 text-sm mb-3 whitespace-pre-wrap">{s.pertanyaan}</p>
              {s.tipe === "essay" ? (
                <p className="text-xs text-gray-500">Dijawab siswa dengan uraian. Dinilai manual oleh guru (menu Koreksi).</p>
              ) : (
                <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                  {s.pilihan.map((p) => (
                    <span
                      key={p.label}
                      className={`px-2 py-1 rounded-sm border ${
                        p.label === s.jawabanBenar ? "border-accent text-accent" : "border-border1"
                      }`}
                    >
                      {p.label}. {p.teks}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
