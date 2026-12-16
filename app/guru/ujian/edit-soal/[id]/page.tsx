"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import { useKategori } from "@/components/guru/useKategori";

interface Pilihan {
  label: string;
  teks: string;
}

type Tipe = "pg" | "essay";

interface SoalForm {
  k: string; // kunci lokal untuk React (bukan id database)
  _id?: string;
  tipe: Tipe;
  pertanyaan: string;
  pilihan: Pilihan[];
  jawabanBenar: string;
}

const LABELS = ["A", "B", "C", "D", "E"];
const pilihanKosong = (): Pilihan[] => LABELS.map((label) => ({ label, teks: "" }));

let counter = 0;
const newKey = () => `k${Date.now()}_${counter++}`;

function soalBaru(tipe: Tipe): SoalForm {
  return {
    k: newKey(),
    tipe,
    pertanyaan: "",
    pilihan: tipe === "pg" ? pilihanKosong() : [],
    jawabanBenar: tipe === "pg" ? "A" : "",
  };
}

/** Data dari server -> bentuk form (pilihan selalu A-E supaya mudah diisi). */
function dariServer(s: any): SoalForm {
  const tipe: Tipe = s.tipe === "essay" ? "essay" : "pg";
  const pilihan =
    tipe === "pg"
      ? LABELS.map((label) => ({ label, teks: s.pilihan?.find((p: Pilihan) => p.label === label)?.teks ?? "" }))
      : [];
  return { k: newKey(), _id: s._id, tipe, pertanyaan: s.pertanyaan, pilihan, jawabanBenar: s.jawabanBenar || (tipe === "pg" ? "A" : "") };
}

export default function EditSoalUjianPage() {
  const router = useRouter();
  const { base } = useKategori();
  const params = useParams();
  const id = params?.id as string;
  const fileRef = useRef<HTMLInputElement>(null);

  const [judul, setJudul] = useState("");
  const [items, setItems] = useState<SoalForm[]>([]);
  const [terkunci, setTerkunci] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  async function muat() {
    const res = await fetch(`/api/guru/ujian/${id}/soal`);
    const data = await res.json();
    setJudul(data.ujian?.judul ?? "");
    setTerkunci(!!data.terkunci);
    setItems((data.soalList || []).map(dariServer));
    setDirty(false);
  }

  useEffect(() => {
    muat().finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // PG selalu di atas, essay selalu di bawah (urutan dalam kelompok tetap)
  const pg = items.filter((s) => s.tipe === "pg");
  const essay = items.filter((s) => s.tipe === "essay");
  const tersusun = [...pg, ...essay];

  function ubah(k: string, patch: Partial<SoalForm>) {
    setItems((prev) => prev.map((s) => (s.k === k ? { ...s, ...patch } : s)));
    setDirty(true);
  }

  function ubahPilihan(k: string, label: string, teks: string) {
    setItems((prev) =>
      prev.map((s) =>
        s.k === k ? { ...s, pilihan: s.pilihan.map((p) => (p.label === label ? { ...p, teks } : p)) } : s
      )
    );
    setDirty(true);
  }

  function tambah(tipe: Tipe) {
    setItems((prev) => [...prev, soalBaru(tipe)]);
    setDirty(true);
  }

  function hapus(s: SoalForm) {
    if (s.pertanyaan.trim() && !confirm("Hapus soal ini?")) return;
    setItems((prev) => prev.filter((x) => x.k !== s.k));
    setDirty(true);
  }

  function cekSebelumSimpan(): string | null {
    for (let i = 0; i < tersusun.length; i++) {
      const s = tersusun[i];
      if (!s.pertanyaan.trim()) return `Soal ${i + 1}: pertanyaan masih kosong`;
      if (s.tipe === "pg") {
        const terisi = s.pilihan.filter((p) => p.teks.trim());
        if (terisi.length < 2) return `Soal ${i + 1}: isi minimal 2 pilihan jawaban`;
        if (!terisi.some((p) => p.label === s.jawabanBenar)) return `Soal ${i + 1}: kunci jawaban harus salah satu pilihan yang terisi`;
      }
    }
    return null;
  }

  async function handleSimpan() {
    setError("");
    setInfo("");
    const masalah = cekSebelumSimpan();
    if (masalah) {
      setError(masalah);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/guru/ujian/${id}/soal`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          soalList: tersusun.map((s) => ({
            _id: s._id,
            tipe: s.tipe,
            pertanyaan: s.pertanyaan,
            pilihan: s.pilihan,
            jawabanBenar: s.jawabanBenar,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Gagal menyimpan soal");
        return;
      }
      router.push(`${base}/soal/${id}`);
    } catch {
      setError("Gagal menyimpan soal. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  async function handleImport(file: File | undefined | null) {
    if (!file) return;
    if (dirty && !confirm("Ada perubahan yang belum disimpan. Setelah impor, perubahan itu akan hilang. Lanjutkan?")) {
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    setError("");
    setInfo("");
    setImporting(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`/api/guru/ujian/${id}/import`, { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Gagal mengimpor soal");
        return;
      }
      await muat();
      let pesan = `${data.berhasil} soal berhasil diimpor.`;
      if (data.gagal?.length) {
        pesan += ` ${data.gagal.length} baris dilewati: ` + data.gagal.map((g: any) => `baris ${g.baris} (${g.alasan})`).join("; ");
      }
      setInfo(pesan);
    } catch {
      setError("Gagal mengimpor soal. Coba lagi.");
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  if (loading) {
    return (
      <div>
        <Topbar title="Edit Soal Ujian" />
        <div className="p-8 text-gray-500">Memuat data...</div>
      </div>
    );
  }

  function kartuSoal(s: SoalForm, nomor: number) {
    return (
      <div key={s.k} className="border border-border1 rounded-md p-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-accent font-semibold text-sm">
            Soal {nomor}{" "}
            <span className="ml-1 text-[9px] border border-border1 rounded-sm px-2 py-0.5 text-gray-400">
              {s.tipe === "essay" ? "ESSAY" : "PILIHAN GANDA"}
            </span>
          </p>
          <button
            type="button"
            onClick={() => hapus(s)}
            disabled={terkunci}
            className="text-[10px] font-bold uppercase text-danger hover:underline disabled:opacity-40"
          >
            Hapus
          </button>
        </div>
        <textarea
          value={s.pertanyaan}
          onChange={(e) => ubah(s.k, { pertanyaan: e.target.value })}
          disabled={terkunci}
          placeholder={s.tipe === "essay" ? "Tuliskan pertanyaan essay di sini..." : "Tuliskan pertanyaan di sini..."}
          rows={s.tipe === "essay" ? 3 : 2}
          className="lms-input mb-3 resize-none"
        />
        {s.tipe === "pg" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {s.pilihan.map((p) => (
              <div key={p.label} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => ubah(s.k, { jawabanBenar: p.label })}
                  disabled={terkunci}
                  className={`w-7 h-7 shrink-0 rounded-sm text-xs font-bold border ${
                    s.jawabanBenar === p.label ? "bg-accent text-black border-accent" : "border-border1 text-gray-400"
                  }`}
                  title="Tandai sebagai jawaban benar"
                >
                  {p.label}
                </button>
                <input
                  value={p.teks}
                  onChange={(e) => ubahPilihan(s.k, p.label, e.target.value)}
                  disabled={terkunci}
                  placeholder={`Pilihan ${p.label}`}
                  className="lms-input flex-1"
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-gray-500">Siswa menjawab dengan uraian. Nilai diberikan manual oleh guru lewat menu Koreksi.</p>
        )}
      </div>
    );
  }

  return (
    <div>
      <Topbar title={`Edit Soal Ujian - ${judul}`} />
      <div className="p-8 space-y-6">
        {terkunci && (
          <div className="lms-card p-4 border border-amber-400 text-amber-300 text-xs">
            Ujian ini sudah dikerjakan siswa, jadi soal dikunci dan tidak bisa diubah lagi.
          </div>
        )}

        <div className="lms-card p-5 flex flex-wrap items-center gap-3">
          <p className="lms-panel-title mr-auto">Impor Soal dari Excel (opsional)</p>
          <a href={`/api/guru/ujian/${id}/import/template`} className="btn-outline-danger !border-gray-600 !text-gray-300">
            Unduh Template
          </a>
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx"
            hidden
            onChange={(e) => handleImport(e.target.files?.[0])}
          />
          <button
            type="button"
            disabled={terkunci || importing}
            onClick={() => fileRef.current?.click()}
            className="btn-accent disabled:opacity-50"
          >
            {importing ? "Mengimpor..." : "Import Excel"}
          </button>
        </div>
        {info && <p className="text-xs text-green-400">{info}</p>}

        <div className="lms-card p-8">
          <div className="flex justify-between items-center mb-5">
            <p className="lms-panel-title">Daftar Soal</p>
            <span className="text-[10px] text-gray-500 uppercase">
              {pg.length} PG • {essay.length} Essay
            </span>
          </div>

          {tersusun.length === 0 && (
            <p className="text-sm text-gray-500 mb-4">Belum ada soal. Tambahkan soal pilihan ganda atau essay dengan tombol di bawah.</p>
          )}

          <div className="space-y-8">
            {pg.length > 0 && (
              <div className="space-y-5">
                <p className="text-[11px] font-extrabold uppercase text-gray-400">Bagian I — Pilihan Ganda</p>
                {pg.map((s, i) => kartuSoal(s, i + 1))}
              </div>
            )}
            {essay.length > 0 && (
              <div className="space-y-5">
                <p className="text-[11px] font-extrabold uppercase text-gray-400">Bagian II — Essay</p>
                {essay.map((s, i) => kartuSoal(s, pg.length + i + 1))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-6">
            <button type="button" onClick={() => tambah("pg")} disabled={terkunci} className="btn-accent disabled:opacity-50">
              + Soal Pilihan Ganda
            </button>
            <button type="button" onClick={() => tambah("essay")} disabled={terkunci} className="btn-accent disabled:opacity-50">
              + Soal Essay
            </button>
          </div>
          <p className="text-[10px] text-gray-500 mt-2">Soal essay otomatis ditempatkan di bagian bawah, setelah semua soal pilihan ganda.</p>

          {error && <p className="text-danger text-xs mt-3">{error}</p>}

          <div className="flex gap-3 pt-5 justify-end">
            <button type="button" onClick={() => router.push(`${base}/soal/${id}`)} className="btn-outline-danger">
              Batal
            </button>
            <button type="button" onClick={handleSimpan} disabled={saving || terkunci} className="btn-accent disabled:opacity-50">
              {saving ? "Menyimpan..." : "Simpan Soal"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
