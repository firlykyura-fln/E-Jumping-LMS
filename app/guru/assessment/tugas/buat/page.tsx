"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import FileUploadField from "@/components/FileUploadField";

interface KelasItem {
  _id: string;
  namaKelas: string;
}

export default function BuatTugasPage() {
  const router = useRouter();
  const [kelasList, setKelasList] = useState<KelasItem[]>([]);
  const [judul, setJudul] = useState("");
  const [kelas, setKelas] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [deadline, setDeadline] = useState("");
  const [error, setError] = useState("");
  const [mapelList, setMapelList] = useState<{ _id: string; nama: string }[]>([]);
  const [subject, setSubject] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/guru/kelas")
      .then((res) => res.json())
      .then((data) => setKelasList(data));

    fetch("/api/guru/mapel")
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data)) return;
        setMapelList(data);
        if (data.length === 1) setSubject(data[0]._id); // hanya 1 mapel: otomatis
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/guru/tugas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul, kelas, deskripsi, deadline, subject, fileUrl }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message || "Gagal menambah tugas");
      return;
    }

    router.push("/guru/assessment");
  }

  return (
    <div>
      <Topbar title="Buat Assessment Baru" />
      <div className="p-8 flex justify-center">
        <div className="lms-card max-w-lg w-full p-6">
          <p className="lms-panel-title mb-1">Form Assessment Baru</p>
          <div className="flex gap-2 my-4">
            <button
              type="button"
              onClick={() => router.push("/guru/assessment/materi/buat")}
              className="px-4 py-1.5 text-xs font-bold uppercase rounded-sm bg-panel2 text-gray-400 border border-border1"
            >
              Materi
            </button>
            <span className="px-4 py-1.5 text-xs font-bold uppercase rounded-sm bg-accent text-black">
              Tugas
            </span>
            <button
              type="button"
              onClick={() => router.push("/guru/assessment/proyek/buat")}
              className="px-4 py-1.5 text-xs font-bold uppercase rounded-sm bg-panel2 text-gray-400 border border-border1"
            >
              Proyek
            </button>
            <button
              type="button"
              onClick={() => router.push("/guru/assessment/kuis/buat")}
              className="px-4 py-1.5 text-xs font-bold uppercase rounded-sm bg-panel2 text-gray-400 border border-border1"
            >
              Kuis
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label className="lms-label">Judul Tugas</label>
              <input
                required
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Masukkan judul tugas..."
                className="lms-input"
              />
            </div>

            {mapelList.length > 0 && (
              <div>
                <label className="lms-label">Mata Pelajaran</label>
                <select
                  required={mapelList.length > 1}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="lms-select"
                >
                  {mapelList.length > 1 && <option value="">Pilih Mata Pelajaran</option>}
                  {mapelList.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.nama}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="lms-label">Kelas</label>
              <select
                required
                value={kelas}
                onChange={(e) => setKelas(e.target.value)}
                className="lms-select"
              >
                <option value="">Pilih Kelas</option>
                {kelasList.map((k) => (
                  <option key={k._id} value={k._id}>
                    {k.namaKelas}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="lms-label">Deskripsi / Petunjuk Pengerjaan</label>
              <textarea
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                rows={3}
                placeholder="Tuliskan instruksi pengerjaan tugas..."
                className="lms-input resize-none"
              />
            </div>

            <div>
              <label className="lms-label">Deadline Pengumpulan</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="lms-input"
              />
            </div>


            <div>
              <FileUploadField
                label="Lampiran Tugas (opsional)"
                value={fileUrl}
                onChange={setFileUrl}
                accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.zip"
              />
              {fileUrl && (
                <button type="button" onClick={() => setFileUrl("")} className="text-[10px] text-danger underline mt-2">
                  Hapus lampiran
                </button>
              )}
            </div>

            {error && <p className="text-danger text-xs">{error}</p>}

            <div className="flex gap-3 pt-2 justify-end">
              <button
                type="button"
                onClick={() => router.push("/guru/assessment")}
                className="btn-outline-danger"
              >
                Batal
              </button>
              <button type="submit" disabled={loading} className="btn-accent">
                {loading ? "Menyimpan..." : "Simpan Assessment"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
