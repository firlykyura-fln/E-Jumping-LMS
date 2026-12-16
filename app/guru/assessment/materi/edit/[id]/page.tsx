"use client";

import { useEffect, useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import FileUploadField from "@/components/FileUploadField";

interface KelasItem {
  _id: string;
  namaKelas: string;
}

export default function EditMateriPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [kelasList, setKelasList] = useState<KelasItem[]>([]);
  const [judul, setJudul] = useState("");
  const [kelas, setKelas] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/guru/kelas")
      .then((res) => res.json())
      .then((data) => setKelasList(data));

    fetch(`/api/guru/materi/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setJudul(data.materi.judul);
        setKelas(data.materi.kelas?._id || "");
        setFileUrl(data.materi.fileUrl || "");
      });
  }, [id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch(`/api/guru/materi/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul, kelas, fileUrl }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message || "Gagal memperbarui materi");
      return;
    }

    router.push("/guru/assessment");
  }

  return (
    <div>
      <Topbar title="Edit Materi" />
      <div className="p-8 flex justify-center">
        <div className="lms-card max-w-lg w-full p-6">
          <p className="lms-panel-title mb-6">Edit Detail Materi Belajar</p>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label className="lms-label">Judul Materi</label>
              <input
                required
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                className="lms-input"
              />
            </div>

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
              <FileUploadField
              label="Upload File Pendukung"
              value={fileUrl}
              onChange={setFileUrl}
              accept=".pdf,.doc,.docx,.ppt,.pptx"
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
                {loading ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
