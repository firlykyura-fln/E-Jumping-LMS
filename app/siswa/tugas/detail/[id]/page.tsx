"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import FileLink from "@/components/FileLink";
import { Loading, BackButton, SectionTitle, fmtTanggal } from "@/components/siswa/ui";

export default function DetailTugasPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [d, setD] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/siswa/tugas/${id}`)
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) return setError(data.message || "Tugas tidak ditemukan");
        if (!data.submission) return router.replace(`/siswa/tugas/upload/${id}`);
        setD(data);
      })
      .catch(() => setError("Gagal memuat tugas"));
  }, [id, router]);

  if (!d) {
    return (
      <div>
        <Topbar title="Detail Tugas" />
        {error ? <p className="p-8 text-danger text-sm">{error}</p> : <Loading />}
      </div>
    );
  }

  const { tugas, submission: sub } = d;
  const dinilai = d.status === "Sudah Dinilai";

  return (
    <div>
      <Topbar title="Detail Tugas" />
      <div className="p-8 space-y-5">
        <p className="text-[10px] text-gray-500">
          <Link href="/siswa/tugas" className="hover:text-accent">Tugas</Link>
          <span className="mx-2">›</span>
          <span className="text-accent font-bold">Detail Tugas</span>
        </p>
        <BackButton href="/siswa/tugas" label="Kembali ke Daftar Tugas" />

        <div className="bg-panel border border-accent rounded-md p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-bold uppercase bg-panel2 border border-border1 text-gray-300 px-2 py-1 rounded-sm">
                Mapel: {tugas.mapel}
              </span>
              <span className="text-[9px] font-bold uppercase border border-green-500 text-green-400 bg-green-500/10 px-2 py-1 rounded-sm">
                Sudah Dikumpulkan
              </span>
            </div>
            <p className="text-xs text-gray-400 flex items-center gap-2">
              Status Penilaian:
              <span
                className={`font-extrabold text-[11px] uppercase px-3 py-1 rounded-sm ${
                  dinilai ? "bg-accent text-black" : "border border-amber-400 text-amber-300 bg-amber-400/10"
                }`}
              >
                {dinilai ? "Sudah Dinilai" : "Menunggu Penilaian"}
              </span>
            </p>
          </div>

          <h2 className="text-2xl font-extrabold text-ink mt-4">{tugas.judul}</h2>
          <p className="text-[10px] text-gray-500 mt-1 pb-4 border-b border-border1">
            Deadline: {tugas.deadline ? fmtTanggal(tugas.deadline) : "Tanpa batas"} <span className="mx-2">|</span>
            <span className="text-green-400">Dikirim pada: {fmtTanggal(sub.submittedAt, true)}</span>
          </p>

          <div className="mt-4">
            <SectionTitle>Deskripsi Tugas</SectionTitle>
            <p className="text-xs text-gray-200 whitespace-pre-wrap leading-relaxed">
              {tugas.deskripsi || "Tidak ada deskripsi."}
            </p>
            {tugas.fileUrl && (
              <p className="text-xs text-gray-400 mt-3">
                Lampiran dari guru: <FileLink url={tugas.fileUrl} />
              </p>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-border1">
            <SectionTitle>File yang Dikumpulkan</SectionTitle>
            <div className="flex items-center gap-3 bg-bgmain border border-border1 rounded-sm px-3 py-3">
              <div className="w-8 h-8 border border-accent/60 rounded-sm text-accent flex items-center justify-center shrink-0">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
                  <path d="M14 3v5h5" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-ink truncate">{sub.fileName}</p>
                <p className="text-[10px] text-gray-500">
                  {sub.sizeLabel} • Diunggah pada {fmtTanggal(sub.submittedAt, true)}
                </p>
              </div>
              <a href={sub.fileUrl} download className="btn-accent-solid-sm !text-[10px]">
                Download File
              </a>
            </div>
            {sub.jawaban && (
              <p className="text-[11px] text-gray-400 mt-3">
                <span className="text-gray-500 uppercase text-[9px]">Catatan Anda: </span>
                {sub.jawaban}
              </p>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-border1">
            <SectionTitle>Catatan Guru &amp; Feedback</SectionTitle>
            <div className="flex items-start gap-3 bg-bgmain border border-border1 rounded-sm p-4">
              <div className="w-9 h-9 rounded-full bg-accent shrink-0" />
              <div>
                <p className="text-xs font-bold text-ink">
                  {tugas.guruNama}
                  <span className="text-gray-500 font-normal">
                    {" "}• Guru {tugas.guruMapel || "Pengampu"}
                  </span>
                </p>
                <p className="text-[11px] text-gray-300 mt-1 leading-relaxed whitespace-pre-wrap">
                  {sub.catatan ? sub.catatan : "Belum ada feedback dari guru."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
