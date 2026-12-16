"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import FileUploadField from "@/components/FileUploadField";

interface KelasItem {
  _id: string;
  namaKelas: string;
}

export default function BuatProyekPage() {
  const router = useRouter();
  const [kelasList, setKelasList] = useState<KelasItem[]>([]);
  const [judul, setJudul] = useState("");
  const [kelas, setKelas] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [bidangProyek, setBidangProyek] = useState("");
  const [deadline, setDeadline] = useState("");
  const [fileLampiran, setFileLampiran] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/guru/kelas")
      .then((res) => res.json())
      .then((data) => setKelasList(data));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/guru/proyek", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        judul,
        kelas,
        deskripsi,
        bidangProyek,
        deadline,
        fileLampiran,
      }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message || "Gagal menambah proyek");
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
            <button
              type="button"
              onClick={() => router.push("/guru/assessment/tugas/buat")}
              className="px-4 py-1.5 text-xs font-bold uppercase rounded-sm bg-panel2 text-gray-400 border border-border1"
            >
              Tugas
            </button>
            <span className="px-4 py-1.5 text-xs font-bold uppercase rounded-sm bg-accent text-black">
              Proyek
            </span>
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
              <label className="lms-label">Judul Proyek</label>
              <input
                required
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Masukkan judul proyek..."
                className="lms-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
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
                <label className="lms-label">Bidang Proyek</label>
                <input
                  value={bidangProyek}
                  onChange={(e) => setBidangProyek(e.target.value)}
                  placeholder="Contoh: Rekayasa, Sosial, Sains"
                  className="lms-input"
                />
              </div>
            </div>

            <div>
              <label className="lms-label">Deskripsi Proyek</label>
              <textarea
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                rows={3}
                placeholder="Jelaskan tujuan dan ruang lingkup proyek..."
                className="lms-input resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="lms-label">Deadline Pengumpulan</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="lms-input"
                />
              </div>
              <FileUploadField
                label="File Acuan Proyek (opsional)"
                value={fileLampiran}
                onChange={setFileLampiran}
                accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.zip"
              />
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
