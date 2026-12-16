"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import { useKategoriSiswa } from "@/components/siswa/useKategoriSiswa";
import { Loading } from "@/components/siswa/ui";

interface Soal {
  _id: string;
  tipe: "pg" | "essay";
  pertanyaan: string;
  pilihan: { label: string; teks: string }[];
}
interface Jawab {
  jawaban: string;
  ragu: boolean;
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}
function fmtTimer(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return `${pad(h)}:${pad(m)}:${pad(sec % 60)}`;
}

export default function KerjakanUjianPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { base, label } = useKategoriSiswa();

  const [judul, setJudul] = useState("");
  const [mapel, setMapel] = useState("");
  const [soal, setSoal] = useState<Soal[]>([]);
  const [jawab, setJawab] = useState<Record<string, Jawab>>({});
  const [idx, setIdx] = useState(0);
  const [sisa, setSisa] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [finishing, setFinishing] = useState(false);
  const deadlineRef = useRef<number>(0);
  const flushEssayRef = useRef<() => Promise<void>>(async () => {});
  const doneRef = useRef(false);

  const selesai = useCallback(async () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setFinishing(true);
    try {
      await flushEssayRef.current();
      await fetch(`/api/siswa/ujian/${id}/selesai`, { method: "POST" });
    } finally {
      router.replace(`${base}/hasil/${id}`);
    }
  }, [id, router, base]);

  // Mulai / lanjutkan ujian
  useEffect(() => {
    fetch(`/api/siswa/ujian/${id}/mulai`, { method: "POST" })
      .then(async (res) => {
        const d = await res.json();
        if (!res.ok) {
          setError(d.message || "Gagal memulai ujian");
          return;
        }
        if (d.selesai) {
          router.replace(`${base}/hasil/${id}`);
          return;
        }
        setJudul(d.ujian.judul);
        setMapel(d.ujian.mapel);
        setSoal(d.soal);
        const map: Record<string, Jawab> = {};
        d.jawaban.forEach((j: any) => (map[j.soal] = { jawaban: j.jawaban, ragu: j.ragu }));
        setJawab(map);
        deadlineRef.current = Date.now() + d.sisaDetik * 1000;
        setSisa(d.sisaDetik);
      })
      .catch(() => setError("Gagal memuat ujian. Coba lagi."))
      .finally(() => setLoading(false));
  }, [id, router]);

  // Timer (dihitung dari deadline agar tidak melenceng)
  useEffect(() => {
    if (loading || error || soal.length === 0) return;
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((deadlineRef.current - Date.now()) / 1000));
      setSisa(s);
      if (s <= 0) {
        clearInterval(t);
        selesai();
      }
    }, 1000);
    return () => clearInterval(t);
  }, [loading, error, soal.length, selesai]);

  async function simpan(soalId: string, body: Partial<Jawab>) {
    const res = await fetch(`/api/siswa/ujian/${id}/jawab`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ soalId, ...body }),
    });
    if (res.status === 409) {
      doneRef.current = true;
      router.replace(`${base}/hasil/${id}`);
    }
  }

  function pilih(label: string) {
    const s = soal[idx];
    setJawab((p) => ({ ...p, [s._id]: { ragu: p[s._id]?.ragu ?? false, jawaban: label } }));
    simpan(s._id, { jawaban: label });
  }

  // Jawaban essay: tampil langsung, disimpan otomatis setelah berhenti mengetik
  const essayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function ketikEssay(teks: string) {
    const s = soal[idx];
    setJawab((p) => ({ ...p, [s._id]: { ragu: p[s._id]?.ragu ?? false, jawaban: teks } }));
    if (essayTimer.current) clearTimeout(essayTimer.current);
    essayTimer.current = setTimeout(() => simpan(s._id, { jawaban: teks }), 700);
  }
  function simpanEssaySekarang() {
    if (essayTimer.current) {
      clearTimeout(essayTimer.current);
      essayTimer.current = null;
      const s = soal[idx];
      simpan(s._id, { jawaban: jawab[s._id]?.jawaban ?? "" });
    }
  }
  function pindah(i: number) {
    simpanEssaySekarang();
    setIdx(Math.max(0, Math.min(soal.length - 1, i)));
  }

  function toggleRagu() {
    const s = soal[idx];
    const ragu = !(jawab[s._id]?.ragu ?? false);
    setJawab((p) => ({ ...p, [s._id]: { jawaban: p[s._id]?.jawaban ?? "", ragu } }));
    simpan(s._id, { ragu });
  }

  flushEssayRef.current = async () => {
    if (essayTimer.current) {
      clearTimeout(essayTimer.current);
      essayTimer.current = null;
      const s = soal[idx];
      if (s?.tipe === "essay") {
        await fetch(`/api/siswa/ujian/${id}/jawab`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ soalId: s._id, jawaban: jawab[s._id]?.jawaban ?? "" }),
        });
      }
    }
  };

  function konfirmasiSelesai() {
    const kosong = soal.filter((s) => !jawab[s._id]?.jawaban).length;
    const ragu = soal.filter((s) => jawab[s._id]?.ragu).length;
    let pesan = "Yakin ingin mengakhiri ujian? Jawaban tidak bisa diubah setelah ini.";
    if (kosong > 0) pesan = `Masih ada ${kosong} soal belum dijawab. ` + pesan;
    if (ragu > 0) pesan = `Ada ${ragu} soal ditandai ragu-ragu. ` + pesan;
    if (confirm(pesan)) selesai();
  }

  const timerChip = (
    <div
      className={`flex items-center gap-2 border rounded-sm px-3 py-1.5 text-xs font-bold ${
        sisa <= 300 ? "border-danger text-danger" : "border-accent text-accent"
      }`}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
      {fmtTimer(sisa)}
    </div>
  );

  if (loading) {
    return (
      <div>
        <Topbar title={`Kerjakan ${label}`} />
        <Loading text={`Menyiapkan ${label.toLowerCase()}...`} />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Topbar title={`Kerjakan ${label}`} />
        <div className="p-8">
          <div className="lms-card p-8 max-w-lg">
            <p className="text-danger font-semibold text-sm mb-4">{error}</p>
            <button onClick={() => router.push(base)} className="btn-accent">
              Kembali ke Daftar {label}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const cur = soal[idx];
  const curJawab = jawab[cur._id];

  function cellClass(i: number) {
    const s = soal[i];
    const j = jawab[s._id];
    if (i === idx) return "bg-accent text-black border-accent";
    if (j?.ragu) return "border-amber-400 text-amber-300 bg-amber-400/10";
    if (j?.jawaban) return "border-green-500 text-green-400 bg-green-500/10";
    return "border-border1 text-gray-500 bg-panel2";
  }

  return (
    <div>
      <Topbar title={`Kerjakan ${label}`} right={timerChip} />
      <div className="p-8 grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-7">
        <div className="space-y-5 min-w-0">
          <div className="lms-card px-4 py-3 flex items-center justify-between gap-3">
            <p className="text-xs font-extrabold uppercase text-accent">
              {judul} <span className="text-blue-400 normal-case font-semibold">- {mapel}</span>
            </p>
            <span className="text-[10px] font-bold bg-panel2 border border-border1 rounded-full px-3 py-1 whitespace-nowrap">
              Soal {idx + 1} dari {soal.length}
            </span>
          </div>

          <div className="lms-card p-7">
            <p className="flex items-center gap-2 text-gray-400 font-extrabold uppercase text-[11px] mb-3">
              <span className="inline-block w-[3px] h-3.5 bg-accent -skew-x-12" />
              Pertanyaan Nomor {idx + 1}
              <span className="ml-1 text-[9px] border border-border1 rounded-sm px-2 py-0.5 text-accent">
                {cur.tipe === "essay" ? "ESSAY" : "PILIHAN GANDA"}
              </span>
            </p>
            <p className="text-sm text-gray-100 whitespace-pre-wrap leading-relaxed">{cur.pertanyaan}</p>
          </div>

          {cur.tipe === "essay" ? (
            <div>
              <textarea
                value={curJawab?.jawaban ?? ""}
                onChange={(e) => ketikEssay(e.target.value)}
                placeholder="Tulis jawaban Anda di sini..."
                rows={10}
                maxLength={5000}
                className="lms-input w-full bg-panel border border-border1 rounded-sm p-4 text-sm leading-relaxed"
              />
              <p className="text-[10px] text-gray-500 mt-1">
                Jawaban tersimpan otomatis. {(curJawab?.jawaban ?? "").length}/5000 karakter.
              </p>
            </div>
          ) : (
          <div className="space-y-2.5">
            {cur.pilihan.map((p) => {
              const aktif = curJawab?.jawaban === p.label;
              return (
                <button
                  key={p.label}
                  onClick={() => pilih(p.label)}
                  className={`w-full flex items-center gap-3 text-left rounded-sm px-4 py-3 border transition-colors ${
                    aktif
                      ? "border-accent bg-accent/10 text-ink"
                      : "border-border1 bg-panel hover:border-accent/50 text-gray-300"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                      aktif ? "bg-accent text-black" : "border border-gray-500 text-gray-400"
                    }`}
                  >
                    {p.label}
                  </span>
                  <span className="text-xs">{p.teks}</span>
                </button>
              );
            })}
          </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => pindah(idx - 1)}
              disabled={idx === 0}
              className="border border-gray-600 bg-panel2 text-gray-200 hover:border-accent text-[11px] font-bold uppercase px-4 py-2 rounded-sm disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <button
              onClick={toggleRagu}
              className={`border text-[11px] font-bold uppercase px-4 py-2 rounded-sm transition-colors ${
                curJawab?.ragu
                  ? "bg-amber-400 border-amber-400 text-black"
                  : "border-amber-400 text-amber-300 hover:bg-amber-400/10"
              }`}
            >
              Tandai Ragu
            </button>
            <div className="flex-1" />
            <button
              onClick={() => pindah(idx + 1)}
              disabled={idx === soal.length - 1}
              className="btn-accent-solid-sm !py-2 disabled:opacity-40"
            >
              Selanjutnya
            </button>
            <button
              onClick={konfirmasiSelesai}
              disabled={finishing}
              className="bg-danger text-white text-[11px] font-bold uppercase px-4 py-2 rounded-sm hover:opacity-90 disabled:opacity-50"
            >
              {finishing ? "Menyimpan..." : `Selesai ${label}`}
            </button>
          </div>
        </div>

        <aside className="lms-card p-5 h-fit">
          <p className="flex items-center gap-2 text-ink font-extrabold uppercase text-[11px] mb-4">
            <span className="inline-block w-[3px] h-3.5 bg-accent -skew-x-12" />
            Navigasi Soal
          </p>
          <div className="grid grid-cols-5 gap-2">
            {soal.map((s, i) => (
              <button
                key={s._id}
                onClick={() => pindah(i)}
                className={`h-8 rounded-sm border text-xs font-bold ${cellClass(i)}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <div className="mt-5 pt-4 border-t border-border1 space-y-2 text-[10px] text-gray-400">
            <p className="flex items-center gap-2"><span className="w-2.5 h-2.5 bg-accent rounded-[2px]" /> Posisi Sekarang</p>
            <p className="flex items-center gap-2"><span className="w-2.5 h-2.5 border border-green-500 bg-green-500/20 rounded-[2px]" /> Sudah Dijawab</p>
            <p className="flex items-center gap-2"><span className="w-2.5 h-2.5 border border-amber-400 bg-amber-400/20 rounded-[2px]" /> Ragu - Ragu</p>
            <p className="flex items-center gap-2"><span className="w-2.5 h-2.5 border border-border1 bg-panel2 rounded-[2px]" /> Belum Dijawab</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
