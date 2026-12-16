"use client";

import { useEffect, useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import FileUploadField from "@/components/FileUploadField";

interface KelasItem {
  _id: string;
  namaKelas: string;
}

function toDateInput(d?: string) {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

export default function EditProyekPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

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

    fetch(`/api/guru/proyek/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setJudul(data.judul);
        setKelas(data.kelas?._id || "");
        setDeskripsi(data.deskripsi || "");
        setBidangProyek(data.bidangProyek || "");
        setDeadline(toDateInput(data.deadline));
        setFileLampiran(data.fileLampiran || "");
      });
  }, [id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch(`/api/guru/proyek/${id}`, {
      method: "PUT",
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
      setError(data.message || "Gagal memperbarui proyek");
      return;
    }

    router.push("/guru/assessment");
  }

  return (
    <div>
      <Topbar title="Edit Proyek" />
      <div className="p-8 flex justify-center">
        <div className="lms-card max-w-lg w-full p-6">
          <p className="lms-panel-title mb-6">Form Perubahan Data Proyek</p>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label className="lms-label">Judul Proyek</label>
              <input
                required
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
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
                <label className="lms-label">Deadline Pengumpulan</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="lms-input"
                />
              </div>
            </div>

            <div>
              <label className="lms-label">Bidang Proyek</label>
              <input
                value={bidangProyek}
                onChange={(e) => setBidangProyek(e.target.value)}
                className="lms-input"
              />
            </div>

            <div>
              <label className="lms-label">Deskripsi / Petunjuk Pengerjaan Proyek</label>
              <textarea
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                rows={4}
                className="lms-input resize-none"
              />
            </div>

            <div>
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
                Batal Perubahan
              </button>
              <button type="submit" disabled={loading} className="btn-accent">
                {loading ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
