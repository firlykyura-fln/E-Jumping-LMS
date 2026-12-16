"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import FileUploadField from "@/components/FileUploadField";
import { useKategori } from "@/components/guru/useKategori";

interface KelasItem {
  _id: string;
  namaKelas: string;
}

export default function BuatUjianPage() {
  const router = useRouter();
  const { isKuis, kategori, listPath, label } = useKategori();
  const [kelasList, setKelasList] = useState<KelasItem[]>([]);
  const [judul, setJudul] = useState("");
  const [kelas, setKelas] = useState("");
  const [tanggalMulai, setTanggalMulai] = useState("");
  const [tanggalSelesai, setTanggalSelesai] = useState("");
  const [durasiMenit, setDurasiMenit] = useState("90");
  const [tipeUjian, setTipeUjian] = useState("UTS");
  const [fileSoal, setFileSoal] = useState("");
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

    const res = await fetch("/api/guru/ujian", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        judul,
        kelas,
        tanggalMulai,
        tanggalSelesai,
        durasiMenit: Number(durasiMenit),
        tipeUjian,
        kategori,
        fileSoal,
        subject,
      }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message || `Gagal membuat ${label.toLowerCase()}`);
      return;
    }

    router.push(listPath);
  }

  return (
    <div>
      <Topbar title={isKuis ? "Buat Assessment Baru" : "Buat Ujian Baru"} />
      <div className="p-8 flex justify-center">
        <div className="lms-card max-w-lg w-full p-6">
          <p className="lms-panel-title mb-1">{isKuis ? "Form Assessment Baru" : "Isi Spesifikasi Ujian"}</p>
          {isKuis && (
            <div className="flex gap-2 my-4">
              {[
                { label: "Materi", href: "/guru/assessment/materi/buat" },
                { label: "Tugas", href: "/guru/assessment/tugas/buat" },
                { label: "Proyek", href: "/guru/assessment/proyek/buat" },
              ].map((t) => (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => router.push(t.href)}
                  className="px-4 py-1.5 text-xs font-bold uppercase rounded-sm bg-panel2 text-gray-400 border border-border1"
                >
                  {t.label}
                </button>
              ))}
              <span className="px-4 py-1.5 text-xs font-bold uppercase rounded-sm bg-accent text-black">
                Kuis
              </span>
            </div>
          )}
          <div className={isKuis ? "" : "mb-5"} />

          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label className="lms-label">Judul {label}</label>
              <input
                required
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder={isKuis ? "Contoh: Kuis Bab 3 Matematika" : "Contoh: UTS Matematika Kelas XII"}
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

            <div className={`grid ${isKuis ? "grid-cols-1" : "grid-cols-2"} gap-6`}>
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
                  </select>
                </div>
              )}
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
            </div>

            <div className="grid grid-cols-2 gap-6">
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
              <div>
                <FileUploadField
                label="Upload File Soal (opsional)"
                value={fileSoal}
                onChange={setFileSoal}
                accept=".pdf,.doc,.docx"
              />
              </div>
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
                {loading ? "Menyimpan..." : `Simpan ${label}`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
