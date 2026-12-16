"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import FileLink from "@/components/FileLink";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from "@/lib/batasFile";
import { Panel, PanelTitle, Loading, labelDeadline } from "@/components/siswa/ui";

const ALLOWED = ["pdf", "doc", "docx"];

interface Detail {
  tugas: { judul: string; deskripsi: string; fileUrl?: string; mapel: string; deadline: string | null };
  status: string;
  terlewat: boolean;
}

export default function UploadTugasPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [detail, setDetail] = useState<Detail | null>(null);
  const [error, setError] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [catatan, setCatatan] = useState("");
  const [drag, setDrag] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch(`/api/siswa/tugas/${id}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) return setError(d.message || "Tugas tidak ditemukan");
        if (d.status !== "Belum Dikumpulkan") return router.replace(`/siswa/tugas/detail/${id}`);
        setDetail(d);
      })
      .catch(() => setError("Gagal memuat tugas"));
  }, [id, router]);

  function pilihFile(f: File | undefined | null) {
    if (!f) return;
    const ext = f.name.split(".").pop()?.toLowerCase() || "";
    if (!ALLOWED.includes(ext)) return setError("Format file harus PDF, DOC, atau DOCX");
    if (f.size > MAX_UPLOAD_BYTES) return setError(`Ukuran file maksimal ${MAX_UPLOAD_MB} MB`);
    setError("");
    setFile(f);
  }

  async function kirim() {
    if (!file) return setError("Pilih file jawaban terlebih dahulu");
    setError("");
    setSending(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const up = await fetch("/api/upload", { method: "POST", body: fd });
      const upData = await up.json();
      if (!up.ok) throw new Error(upData.message || "Gagal mengunggah file");

      const res = await fetch(`/api/siswa/tugas/${id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileUrl: upData.url, fileName: file.name, catatan }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal mengumpulkan tugas");
      router.push(`/siswa/tugas/konfirmasi/${id}`);
    } catch (e: any) {
      setError(e.message || "Terjadi kesalahan");
      setSending(false);
    }
  }

  if (!detail) {
    return (
      <div>
        <Topbar title="Upload Tugas" />
        {error ? <p className="p-8 text-danger text-sm">{error}</p> : <Loading />}
      </div>
    );
  }

  const { tugas } = detail;

  return (
    <div>
      <Topbar title={`Upload Tugas - ${tugas.judul}`} />
      <div className="p-8 space-y-7">
        <Panel>
          <PanelTitle>Detail Informasi Tugas</PanelTitle>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-4 border-b border-border1">
            <div>
              <p className="text-[9px] uppercase text-gray-500">Judul Tugas</p>
              <p className="text-accent font-extrabold text-sm mt-1">{tugas.judul}</p>
            </div>
            <div>
              <p className="text-[9px] uppercase text-gray-500">Mata Pelajaran</p>
              <p className="text-ink font-bold text-sm mt-1">{tugas.mapel}</p>
            </div>
            <div>
              <p className="text-[9px] uppercase text-gray-500">Batas Waktu / Deadline</p>
              <p className="text-danger font-extrabold text-sm mt-1">{labelDeadline(tugas.deadline)}</p>
            </div>
          </div>
          <p className="text-[9px] uppercase text-gray-500 mt-4">Deskripsi Penugasan</p>
          <p className="text-xs text-gray-200 mt-1 whitespace-pre-wrap">{tugas.deskripsi || "Tidak ada deskripsi."}</p>
          {tugas.fileUrl && (
            <div className="mt-4">
              <p className="text-[9px] uppercase text-gray-500 mb-1">Lampiran dari Guru</p>
              <FileLink url={tugas.fileUrl} className="text-xs" />
            </div>
          )}
        </Panel>

        <Panel>
          <PanelTitle>Unggah Berkas Jawaban</PanelTitle>

          <div
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); pilihFile(e.dataTransfer.files?.[0]); }}
            className={`border-2 border-dashed rounded-md py-10 flex flex-col items-center text-center transition-colors ${
              drag ? "border-accent bg-accent/5" : "border-accent/70"
            }`}
          >
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-accent" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 18a4 4 0 0 1-.5-7.97A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9H7Z" />
              <path d="M12 12v6m0-6-2.5 2.5M12 12l2.5 2.5" />
            </svg>
            {file ? (
              <>
                <p className="text-xs font-bold text-ink mt-3">{file.name}</p>
                <p className="text-[10px] text-gray-500 mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                <button type="button" onClick={() => setFile(null)} className="text-[10px] text-danger underline mt-2">
                  Hapus file
                </button>
              </>
            ) : (
              <>
                <p className="text-xs font-bold text-ink mt-3">Tarik &amp; Lepaskan File disini, atau klik tombol dibawah</p>
                <p className="text-[10px] text-gray-500 mt-1">Format file yang didukung: PDF, DOC, DOCX (Maksimal {MAX_UPLOAD_MB} MB)</p>
              </>
            )}
            <button type="button" onClick={() => inputRef.current?.click()} className="btn-accent-solid-sm mt-4">
              {file ? "Ganti File" : "Pilih File Komputer"}
            </button>
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.doc,.docx"
              className="hidden"
              onChange={(e) => { pilihFile(e.target.files?.[0]); e.target.value = ""; }}
            />
          </div>

          <label className="block text-[9px] uppercase text-gray-500 mt-5 mb-2">Catatan / Komentar Tambahan (Opsional)</label>
          <textarea
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            rows={4}
            maxLength={2000}
            placeholder="Tambahkan pesan atau catatan penting untuk Guru pengampu tugas di sini..."
            className="w-full bg-bgmain border border-border1 focus:border-accent outline-none rounded-sm p-3 text-xs text-gray-200 placeholder-gray-600"
          />

          {error && <p className="text-danger text-xs mt-3">{error}</p>}

          <div className="flex justify-end gap-3 mt-4">
            <button
              type="button"
              onClick={() => router.push("/siswa/tugas")}
              disabled={sending}
              className="border border-gray-600 text-gray-300 hover:border-accent text-[11px] font-bold uppercase px-6 py-2 rounded-sm"
            >
              Batal
            </button>
            <button type="button" onClick={kirim} disabled={sending || !file} className="btn-accent">
              {sending ? "Mengunggah..." : "Unggah Tugas Sekarang"}
            </button>
          </div>
        </Panel>
      </div>
    </div>
  );
}
