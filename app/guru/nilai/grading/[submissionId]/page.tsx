"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import FileLink from "@/components/FileLink";

interface SubmissionData {
  _id: string;
  jawaban?: string;
  fileUrl?: string;
  fileName?: string;
  nilai?: number | null;
  catatan?: string;
  siswa: { name: string };
  assignment: {
    judul: string;
    deskripsi?: string;
    kelas: { namaKelas: string } | null;
  };
}

export default function TugasGradingPage() {
  const router = useRouter();
  const params = useParams();
  const submissionId = params?.submissionId as string;

  const [data, setData] = useState<SubmissionData | null>(null);
  const [nilai, setNilai] = useState("");
  const [catatan, setCatatan] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/guru/submissions/${submissionId}`)
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setNilai(d.nilai != null ? String(d.nilai) : "");
        setCatatan(d.catatan || "");
      })
      .finally(() => setLoading(false));
  }, [submissionId]);

  async function handleSimpan() {
    setSaving(true);
    setError("");

    const res = await fetch(`/api/guru/submissions/${submissionId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nilai: Number(nilai), catatan }),
    });

    setSaving(false);

    if (!res.ok) {
      setError("Gagal menyimpan nilai. Coba lagi.");
      return;
    }

    router.push("/guru/nilai");
  }

  if (loading) {
    return (
      <div>
        <Topbar title="Guru Nilai" />
        <div className="p-8 text-gray-500">Memuat data...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div>
        <Topbar title="Guru Nilai" />
        <div className="p-8 text-gray-500">Data pengumpulan tidak ditemukan.</div>
      </div>
    );
  }

  return (
    <div>
      <Topbar title={`Guru Nilai - ${data.assignment.judul}`} />
      <div className="p-8">
        <button
          onClick={() => router.back()}
          className="lms-back mb-4"
        >
          &larr; Kembali ke Rekap
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lms-card p-8 lg:col-span-2">
            <p className="text-accent font-bold text-base mb-1">
              {data.assignment.deskripsi || data.assignment.judul}
            </p>
            <p className="text-[11px] text-gray-500 mb-4">
              Dari: {data.siswa.name} &middot; {data.assignment.kelas?.namaKelas}
            </p>
            <p className="text-gray-300 text-sm whitespace-pre-line leading-relaxed">
              {data.jawaban || "Siswa belum mengisi jawaban teks. Cek lampiran file jika ada."}
            </p>
            {data.fileUrl && (
              <p className="text-xs mt-4 text-gray-400">
                Lampiran: <FileLink url={data.fileUrl} nama={data.fileName} />
              </p>
            )}
          </div>

          <div className="lms-card p-8">
            <p className="text-gray-100 font-bold mb-1">{data.siswa.name}</p>
            <p className="text-[11px] text-gray-500 mb-5">
              {data.assignment.kelas?.namaKelas} &middot; {data.assignment.judul}
            </p>

            <label className="lms-label">Nilai</label>
            <input
              type="number"
              min={0}
              max={100}
              value={nilai}
              onChange={(e) => setNilai(e.target.value)}
              className="lms-input text-2xl font-bold text-accent mb-5"
            />

            <label className="lms-label">Catatan / Feedback untuk Siswa</label>
            <textarea
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              rows={4}
              placeholder="Tuliskan masukan untuk siswa mengenai tugas ini..."
              className="lms-input resize-none mb-5"
            />

            {error && <p className="text-danger text-xs mb-3">{error}</p>}

            <button
              onClick={handleSimpan}
              disabled={saving || !nilai}
              className="btn-accent w-full mb-2 disabled:opacity-50"
            >
              {saving ? "Menyimpan..." : "Simpan Nilai, Kembali ke Guru Nilai"}
            </button>
            <button
              onClick={() => router.back()}
              className="btn-outline-danger w-full"
            >
              Batal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
