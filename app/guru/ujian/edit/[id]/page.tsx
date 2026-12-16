"use client";

import { useEffect, useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import { useKategori } from "@/components/guru/useKategori";

interface KelasItem {
  _id: string;
  namaKelas: string;
}

function toLocalInput(dateStr?: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function EditUjianPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const { isKuis, kategori, listPath, label } = useKategori();

  const [kelasList, setKelasList] = useState<KelasItem[]>([]);
  const [judul, setJudul] = useState("");
  const [kelas, setKelas] = useState("");
  const [tanggalMulai, setTanggalMulai] = useState("");
  const [tanggalSelesai, setTanggalSelesai] = useState("");
  const [durasiMenit, setDurasiMenit] = useState("90");
  const [tipeUjian, setTipeUjian] = useState("UTS");
  const [status, setStatus] = useState("Draft");
  const [mapelList, setMapelList] = useState<{ _id: string; nama: string }[]>([]);
  const [subject, setSubject] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/guru/kelas")
      .then((res) => res.json())
      .then((data) => setKelasList(data));

    fetch("/api/guru/mapel")
      .then((res) => res.json())
      .then((data) => Array.isArray(data) && setMapelList(data))
      .catch(() => {});

    fetch(`/api/guru/ujian/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setJudul(data.judul);
        setKelas(data.kelas?._id || "");
        setTanggalMulai(toLocalInput(data.tanggalMulai));
        setTanggalSelesai(toLocalInput(data.tanggalSelesai));
        setDurasiMenit(String(data.durasiMenit ?? 90));
        setTipeUjian(data.tipeUjian || "UTS");
        setStatus(data.status || "Draft");
        setSubject(data.subject?._id || data.subject || "");
      });
  }, [id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch(`/api/guru/ujian/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        judul,
        kelas,
        tanggalMulai,
        tanggalSelesai,
        durasiMenit: Number(durasiMenit),
        tipeUjian,
        kategori,
        status,
        subject,
      }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message || `Gagal memperbarui ${label.toLowerCase()}`);
      return;
    }

    router.push(listPath);
  }

  return (
    <div>
      <Topbar title={`Edit ${label}`} />
      <div className="p-8 flex justify-center">
        <div className="lms-card max-w-lg w-full p-6">
          <p className="lms-panel-title mb-6">Edit Spesifikasi {label}</p>

          <form onSubmit={handleSubmit} className="space-y-7">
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

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="lms-label">Judul {label}</label>
                <input
                  required
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  className="lms-input"
                />
              </div>
              <div>
                <label className="lms-label">Kelas Penerima</label>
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
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="lms-label">Tanggal Waktu Mulai</label>
                <input
                  type="datetime-local"
                  required
                  value={tanggalMulai}
                  onChange={(e) => setTanggalMulai(e.target.value)}
                  className="lms-input"
                />
              </div>
              {!isKuis && (
                <div>
                  <label className="lms-label">Tipe Ujian</label>
                  <select
                    value={tipeUjian}
                    onChange={(e) => setTipeUjian(e.target.value)}
                    className="lms-select"
                  >
                    <option value="UTS">UTS (Ujian Tengah Semester)</option>
                    <option value="UAS">UAS (Ujian Akhir Semester)</option>
                    <option value="Ulangan Harian">Ulangan Harian</option>
                    {!["UTS", "UAS", "Ulangan Harian"].includes(tipeUjian) && (
                      <option value={tipeUjian}>{tipeUjian} (lama)</option>
                    )}
                  </select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="lms-label">Tanggal Waktu Selesai</label>
                <input
                  type="datetime-local"
                  required
                  value={tanggalSelesai}
                  onChange={(e) => setTanggalSelesai(e.target.value)}
                  className="lms-input"
                />
              </div>
              <div>
                <label className="lms-label">Durasi (Menit)</label>
                <input
                  type="number"
                  required
                  value={durasiMenit}
                  onChange={(e) => setDurasiMenit(e.target.value)}
                  className="lms-input"
                />
              </div>
            </div>

            <div>
              <label className="lms-label">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="lms-select"
              >
                <option value="Draft">Draft</option>
                <option value="Aktif">Aktif</option>
                <option value="Selesai">Selesai</option>
              </select>
            </div>


            {error && <p className="text-danger text-xs">{error}</p>}

            <div className="flex gap-3 pt-2 justify-end">
              <button
                type="button"
                onClick={() => router.push(listPath)}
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
