"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import { useKategori } from "@/components/guru/useKategori";

interface EssayItem {
  soalId: string;
  no: number;
  pertanyaan: string;
  jawaban: string;
  nilai: number | null;
}
interface Data {
  judul: string;
  nama: string;
  username: string;
  skor: number;
  totalSoal: number;
  perluKoreksi: boolean;
  essay: EssayItem[];
}

export default function NilaiEssayPage() {
  const { id, hasilId } = useParams<{ id: string; hasilId: string }>();
  const router = useRouter();
  const { base } = useKategori();
  const [data, setData] = useState<Data | null>(null);
  const [nilai, setNilai] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/guru/ujian/${id}/koreksi/${hasilId}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) {
          setError(d.message || "Gagal memuat data");
          return;
        }
        setData(d);
        const awal: Record<string, string> = {};
        d.essay.forEach((e: EssayItem) => (awal[e.soalId] = e.nilai === null ? "" : String(e.nilai)));
        setNilai(awal);
      })
      .catch(() => setError("Gagal memuat data"));
  }, [id, hasilId]);

  async function simpan() {
    setError("");
    for (const [, v] of Object.entries(nilai)) {
      if (v === "") continue;
      const n = Number(v);
      if (!Number.isFinite(n) || n < 0 || n > 100) {
        setError("Nilai essay harus angka 0 - 100");
        return;
      }
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/guru/ujian/${id}/koreksi/${hasilId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nilai }),
      });
      const d = await res.json();
      if (!res.ok) {
        setError(d.message || "Gagal menyimpan nilai");
        return;
      }
      router.push(`${base}/koreksi/${id}`);
    } catch {
      setError("Gagal menyimpan nilai. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <Topbar title={`Nilai Essay - ${data?.nama ?? ""}`} />
      <div className="p-8 space-y-6">
        {error && !data && <p className="text-danger text-sm">{error}</p>}
        {data && (
          <>
            <div className="lms-card p-5 flex flex-wrap items-center gap-6">
              <div>
                <p className="text-[9px] uppercase text-gray-500">Siswa</p>
                <p className="text-sm font-bold text-ink">
                  {data.nama} <span className="text-gray-500 font-normal">({data.username})</span>
                </p>
              </div>
              <div>
                <p className="text-[9px] uppercase text-gray-500">Ujian</p>
                <p className="text-sm font-bold text-ink">{data.judul}</p>
              </div>
              <div>
                <p className="text-[9px] uppercase text-gray-500">Skor Saat Ini</p>
                <p className="text-sm font-bold text-accent">{data.skor}</p>
              </div>
              <p className="text-[10px] text-gray-500 max-w-sm">
                Tiap soal bobotnya sama. Nilai essay 0–100 dihitung proporsional bersama soal pilihan ganda. Skor akhir diperbarui otomatis setelah disimpan.
              </p>
            </div>

            {data.essay.map((e) => (
              <div key={e.soalId} className="lms-card p-6 space-y-3">
                <p className="text-accent font-semibold text-sm">Soal {e.no} (Essay)</p>
                <p className="text-sm text-gray-200 whitespace-pre-wrap">{e.pertanyaan}</p>
                <div className="bg-panel2 border border-border1 rounded-sm p-4">
                  <p className="text-[9px] uppercase text-gray-500 mb-1">Jawaban Siswa</p>
                  {e.jawaban.trim() ? (
                    <p className="text-sm text-gray-100 whitespace-pre-wrap leading-relaxed">{e.jawaban}</p>
                  ) : (
                    <p className="text-sm text-gray-500 italic">Tidak dijawab (nilai otomatis 0)</p>
                  )}
                </div>
                {e.jawaban.trim() && (
                  <div className="max-w-[160px]">
                    <label className="lms-label">Nilai (0-100)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={nilai[e.soalId] ?? ""}
                      onChange={(ev) => setNilai((p) => ({ ...p, [e.soalId]: ev.target.value }))}
                      className="lms-input"
                    />
                  </div>
                )}
              </div>
            ))}

            {error && <p className="text-danger text-xs">{error}</p>}
            <div className="flex gap-3 justify-end">
              <button onClick={() => router.push(`${base}/koreksi/${id}`)} className="btn-outline-danger">
                Batal
              </button>
              <button onClick={simpan} disabled={saving} className="btn-accent disabled:opacity-50">
                {saving ? "Menyimpan..." : "Simpan Nilai"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
