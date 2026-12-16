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

export default function EditTugasPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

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
      .then((data) => Array.isArray(data) && setMapelList(data))
      .catch(() => {});

    fetch(`/api/guru/tugas/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setJudul(data.judul);
        setKelas(data.kelas?._id || "");
        setDeskripsi(data.deskripsi || "");
        setDeadline(toDateInput(data.deadline));
        setSubject(data.subject?._id || data.subject || "");
        setFileUrl(data.fileUrl || "");
      });
  }, [id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch(`/api/guru/tugas/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul, kelas, deskripsi, deadline, subject, fileUrl }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message || "Gagal memperbarui tugas");
      return;
    }

    router.push("/guru/assessment");
  }

  return (
    <div>
      <Topbar title="Edit Tugas" />
      <div className="p-8 flex justify-center">
        <div className="lms-card max-w-lg w-full p-6">
          <p className="lms-panel-title mb-6">Form Perubahan Tugas</p>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label className="lms-label">Judul Tugas</label>
              <input
                required
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                className="lms-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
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
              <label className="lms-label">Deskripsi / Petunjuk Pengerjaan</label>
              <textarea
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                rows={4}
                className="lms-input resize-none"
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
                Batal Perubahan
              </button>
              <button type="submit" disabled={loading} className="btn-accent">
                {loading ? "Menyimpan..." : "Simpan Data"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
