"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

export interface ImportColumn {
  key: string;
  label: string;
  /** tampilkan sebagai •••••• (untuk password) */
  mask?: boolean;
}

interface Props {
  title: string;
  /** mis. "siswa", "guru", "kelas" */
  noun: string;
  /** mis. "/api/admin/siswa/import" */
  apiBase: string;
  backHref: string;
  backLabel: string;
  columns: ImportColumn[];
  instructions: React.ReactNode[];
}

interface Preview {
  rows: Record<string, any>[];
  total: number;
  valid: number;
  invalid: number;
}
interface Hasil {
  berhasil: number;
  gagal: { baris: number; label: string; alasan: string }[];
}

const btnOutline =
  "border border-gray-600 text-gray-300 hover:border-accent text-[11px] font-bold uppercase px-5 py-2 rounded-sm";

export default function ImportExcel({ title, noun, apiBase, backHref, backLabel, columns, instructions }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [hasil, setHasil] = useState<Hasil | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function pilihFile(file: File | undefined | null) {
    if (!file) return;
    setError("");
    setHasil(null);
    setPreview(null);
    setFileName(file.name);
    setLoading(true);

    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch(`${apiBase}/preview`, { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) setError(data.message || "Gagal membaca file");
      else setPreview(data);
    } catch {
      setError("Gagal menghubungi server");
    }
    setLoading(false);
  }

  async function importSekarang() {
    if (!preview) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(apiBase, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: preview.rows }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.message || "Gagal import");
      else {
        setHasil(data);
        setPreview(null);
      }
    } catch {
      setError("Gagal menghubungi server");
    }
    setLoading(false);
  }

  function reset() {
    setPreview(null);
    setHasil(null);
    setFileName("");
    setError("");
  }

  return (
    <div>
      <Topbar title={title} />
      <div className="p-8 space-y-7 max-w-5xl">
        {!hasil && (
          <div className="lms-card p-7">
            <p className="lms-panel-title mb-3">Import dari Excel</p>
            <ol className="text-xs text-gray-400 space-y-1 mb-4 list-decimal list-inside">
              {instructions.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ol>

            <div className="flex flex-wrap items-center gap-3">
              <a href={`${apiBase}/template`} className="btn-accent-solid-sm inline-block">
                Download Template
              </a>
              <button type="button" onClick={() => inputRef.current?.click()} disabled={loading} className="btn-accent">
                {loading && !preview ? "Membaca file..." : "Pilih File Excel (.xlsx)"}
              </button>
              {fileName && <span className="text-xs text-gray-400">{fileName}</span>}
              <button type="button" onClick={() => router.push(backHref)} className={btnOutline}>
                Kembali
              </button>
              <input
                ref={inputRef}
                type="file"
                accept=".xlsx"
                className="hidden"
                onChange={(e) => {
                  pilihFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </div>
            {error && <p className="text-danger text-xs mt-3">{error}</p>}
          </div>
        )}

        {preview && (
          <div className="lms-card p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <p className="lms-panel-title">Pratinjau Data</p>
              <p className="text-xs">
                <span className="text-green-400 font-bold">{preview.valid} siap diimport</span>
                {preview.invalid > 0 && (
                  <span className="text-danger font-bold ml-3">{preview.invalid} bermasalah (akan dilewati)</span>
                )}
              </p>
            </div>

            <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
              <table className="lms-table">
                <thead>
                  <tr>
                    <th>Baris</th>
                    {columns.map((c) => (
                      <th key={c.key}>{c.label}</th>
                    ))}
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.rows.map((r) => (
                    <tr key={r.baris} className={r.error ? "bg-danger/5" : ""}>
                      <td className="text-xs">{r.baris}</td>
                      {columns.map((c) => (
                        <td key={c.key} className="text-xs">
                          {c.mask ? (r[c.key] ? "••••••" : "-") : r[c.key] || "-"}
                        </td>
                      ))}
                      <td className={`text-xs font-semibold ${r.error ? "text-danger" : "text-green-400"}`}>
                        {r.error || "OK"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {error && <p className="text-danger text-xs mt-3">{error}</p>}

            <div className="flex gap-3 mt-4">
              <button type="button" onClick={reset} disabled={loading} className={btnOutline}>
                Batal
              </button>
              <button type="button" onClick={importSekarang} disabled={loading || preview.valid === 0} className="btn-accent disabled:opacity-40">
                {loading ? "Menyimpan..." : `Import ${preview.valid} ${noun}`}
              </button>
            </div>
          </div>
        )}

        {hasil && (
          <div className="lms-card p-7">
            <p className="lms-panel-title mb-3">Hasil Import</p>
            <p className="text-sm text-green-400 font-bold">
              {hasil.berhasil} {noun} berhasil ditambahkan.
            </p>
            {hasil.gagal.length > 0 && (
              <div className="mt-4">
                <p className="text-sm text-danger font-bold mb-2">{hasil.gagal.length} baris dilewati:</p>
                <ul className="text-xs text-gray-400 space-y-1">
                  {hasil.gagal.map((g, i) => (
                    <li key={i}>
                      Baris {g.baris}
                      {g.label ? ` (${g.label})` : ""}: <span className="text-danger">{g.alasan}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-[11px] text-gray-500 mt-2">
                  Perbaiki baris di atas di file Excel, lalu import ulang. Data yang sudah masuk akan dilewati karena sudah terdaftar.
                </p>
              </div>
            )}
            <div className="flex gap-3 mt-5">
              <button type="button" onClick={reset} className={btnOutline}>
                Import Lagi
              </button>
              <button type="button" onClick={() => router.push(backHref)} className="btn-accent">
                {backLabel}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
