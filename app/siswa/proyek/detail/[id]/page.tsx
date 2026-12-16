"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Topbar from "@/components/Topbar";
import { Loading, BackButton, fmtTanggal } from "@/components/siswa/ui";

const badge: Record<string, string> = {
  Selesai: "border-green-500 text-green-400 bg-green-500/10",
  "Dalam Proses": "border-blue-500 text-blue-400 bg-blue-500/10",
  "Belum Mulai": "border-gray-600 text-gray-400",
};
const dot: Record<string, string> = {
  Selesai: "bg-accent",
  "Dalam Proses": "bg-blue-500",
  "Belum Mulai": "bg-gray-600",
};
const statusHead: Record<string, string> = {
  "Dalam Proses": "border-accent text-accent",
  Baru: "border-blue-400 text-blue-400",
  "Menunggu Review": "border-amber-400 text-amber-400",
  Selesai: "border-green-500 text-green-400",
};

function BlockTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-ink font-extrabold uppercase text-xs mb-3">
      <span className="inline-block w-[3px] h-3.5 bg-accent -skew-x-12" />
      {children}
    </p>
  );
}

export default function DetailProyekPage() {
  const { id } = useParams<{ id: string }>();
  const [d, setD] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/siswa/proyek/${id}`)
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) setError(data.message || "Proyek tidak ditemukan");
        else setD(data);
      })
      .catch(() => setError("Gagal memuat proyek"));
  }, [id]);

  if (!d) {
    return (
      <div>
        <Topbar title="Detail Proyek" />
        {error ? <p className="p-8 text-danger text-sm">{error}</p> : <Loading />}
      </div>
    );
  }

  return (
    <div>
      <Topbar title="Detail Proyek" />
      <div className="p-8 space-y-7">
        <BackButton href="/siswa/proyek" label="Kembali" />

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-7">
          <div className="space-y-7 min-w-0">
            <div className="bg-panel border border-accent rounded-md p-5">
              <BlockTitle>Informasi Proyek Utama</BlockTitle>
              <p className="text-[9px] uppercase text-accent">Judul Proyek</p>
              <h2 className="text-xl font-extrabold text-ink mt-1 pb-4 border-b border-border1">{d.judul}</h2>
              <div className="grid grid-cols-3 gap-6 mt-4">
                <div>
                  <p className="text-[9px] uppercase text-gray-500">Kelas</p>
                  <p className="text-xs font-bold text-ink mt-1">{d.kelas}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase text-gray-500">Batas Waktu / Deadline</p>
                  <p className="text-xs font-bold text-ink mt-1">{d.deadline ? fmtTanggal(d.deadline) : "-"}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase text-gray-500">Status Proyek</p>
                  <span className={`inline-block mt-1 text-[9px] font-bold uppercase px-2 py-1 border rounded-sm ${statusHead[d.status] || ""}`}>
                    {d.status}
                  </span>
                </div>
              </div>
            </div>

            {d.namaTim && (
              <div className="lms-card p-5 flex items-center justify-between gap-4">
                <BlockTitle>Status Penilaian Kelompok</BlockTitle>
                {d.dinilai ? (
                  <span className="bg-accent text-black font-extrabold text-[11px] uppercase px-3 py-1 rounded-sm">
                    Sudah Dinilai
                  </span>
                ) : (
                  <span className="text-xs text-gray-500">Belum dinilai</span>
                )}
              </div>
            )}

            <div className="lms-card p-7">
              <BlockTitle>Deskripsi &amp; Tujuan Proyek</BlockTitle>
              <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-wrap">
                {d.deskripsi || "Belum ada deskripsi proyek."}
              </p>
            </div>

            <div className="lms-card p-7">
              <BlockTitle>Tahapan Progress Proyek (P5)</BlockTitle>
              {d.tahapan.length === 0 ? (
                <p className="text-xs text-gray-500">Guru belum menambahkan tahapan proyek.</p>
              ) : (
                <ol className="space-y-5">
                  {d.tahapan.map((t: any, i: number) => (
                    <li key={i} className="flex gap-3">
                      <span className={`mt-1 w-2.5 h-2.5 rounded-full shrink-0 ${dot[t.status] || "bg-gray-600"}`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-xs font-bold text-ink">{i + 1}. {t.judul}</p>
                          <span className={`text-[8px] font-bold uppercase px-2 py-0.5 border rounded-sm whitespace-nowrap ${badge[t.status] || ""}`}>
                            {t.status}
                          </span>
                        </div>
                        {t.deskripsi && <p className="text-[10px] text-gray-500 mt-0.5">{t.deskripsi}</p>}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>

          <div className="space-y-7">
            <div className="lms-card p-5">
              <BlockTitle>Anggota Kelompok{d.namaTim ? ` (${d.namaTim})` : ""}</BlockTitle>
              {d.anggota.length === 0 ? (
                <p className="text-xs text-gray-500">Kamu belum terdaftar di kelompok mana pun.</p>
              ) : (
                <div className="space-y-2">
                  {d.anggota.map((a: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 bg-bgmain border border-border1 rounded-sm px-3 py-2.5">
                      <div className={`w-8 h-8 rounded-full border-2 shrink-0 ${a.saya ? "border-accent" : "border-border1"}`} />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-ink flex items-center gap-2">
                          {a.nama}
                          {a.ketua && (
                            <span className="bg-accent text-black text-[8px] px-1.5 py-0.5 rounded-sm">KETUA</span>
                          )}
                        </p>
                        {a.peran && <p className="text-[9px] text-gray-500">{a.peran}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lms-card p-5">
              <BlockTitle>File &amp; Dokumen Acuan</BlockTitle>
              {d.files.length === 0 ? (
                <p className="text-xs text-gray-500">Belum ada dokumen acuan.</p>
              ) : (
                <div className="space-y-2">
                  {d.files.map((f: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 bg-bgmain border border-border1 rounded-sm px-3 py-2.5">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-accent">
                        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
                        <path d="M14 3v5h5" />
                      </svg>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-bold text-ink truncate">{f.nama}</p>
                        <p className="text-[9px] text-gray-500">{f.sizeLabel} • {fmtTanggal(f.tanggal)}</p>
                      </div>
                      <a
                        href={f.url}
                        download
                        aria-label={`Download ${f.nama}`}
                        className="w-7 h-7 rounded-sm border border-accent text-accent hover:bg-accent hover:text-black flex items-center justify-center transition-colors"
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />
                        </svg>
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
