"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import { daftarPeriode, periodeSekarang } from "@/lib/semester";

interface TugasRow {
  _id: string;
  judul: string;
  kelas: { namaKelas: string } | null;
  deadline?: string;
  totalSiswa: number;
  sudahDinilai: number;
  belumDinilai: number;
  status: string;
}

interface Opsi {
  _id: string;
  nama: string;
}

interface SiswaRekap {
  _id: string;
  nama: string;
  nilaiTugas: number | null;
  nilaiUjian: number | null;
  status: string;
}

interface RekapData {
  siswa: SiswaRekap[];
  totalDinilai: number;
  lengkap: number;
  perluPerhatian: number;
  rataRata: number;
}

function fmtDate(d?: string) {
  if (!d) return "-";
  return new Date(d).toLocaleDateString("id-ID");
}

function statusColor(status: string) {
  if (status === "Lulus") return "bg-accent text-black";
  if (status === "Belum Lengkap") return "bg-danger text-white";
  return "bg-panel2 text-gray-300 border border-border1";
}

export default function GuruNilaiPage() {
  const router = useRouter();
  const [tugasList, setTugasList] = useState<TugasRow[]>([]);
  const [rekap, setRekap] = useState<RekapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [mapelList, setMapelList] = useState<Opsi[]>([]);
  const [kelasList, setKelasList] = useState<Opsi[]>([]);
  const [mapelId, setMapelId] = useState("");
  const [kelasId, setKelasId] = useState("");
  const [periode, setPeriode] = useState(periodeSekarang().kode); // "semua" = semua semester

  // Isi pilihan dropdown sekali saat halaman dibuka
  useEffect(() => {
    fetch("/api/guru/mapel")
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setMapelList(d))
      .catch(() => {});
    fetch("/api/guru/kelas")
      .then((r) => r.json())
      .then((d) =>
        Array.isArray(d) && setKelasList(d.map((k: any) => ({ _id: k._id, nama: k.namaKelas })))
      )
      .catch(() => {});
  }, []);

  // Muat ulang daftar tugas & rekap tiap kali filter berubah
  useEffect(() => {
    const qs = new URLSearchParams();
    if (kelasId) qs.set("kelas", kelasId);
    if (mapelId) qs.set("mapel", mapelId);
    if (periode !== "semua") qs.set("periode", periode);
    const q = qs.toString() ? `?${qs.toString()}` : "";

    setLoading(true);
    Promise.all([
      fetch(`/api/guru/nilai/tugas${q}`).then((r) => r.json()),
      fetch(`/api/guru/nilai/rekap${q}`).then((r) => r.json()),
    ])
      .then(([t, r]) => {
        setTugasList(Array.isArray(t) ? t : []);
        setRekap(r && Array.isArray(r.siswa) ? r : null);
      })
      .finally(() => setLoading(false));
  }, [kelasId, mapelId, periode]);

  return (
    <div>
      <Topbar title="Guru Nilai" />
      <div className="p-8 space-y-6">
        <div className="grid grid-cols-3 gap-6">
          <div>
            <label className="lms-label">Pilih Mata Pelajaran</label>
            <select value={mapelId} onChange={(e) => setMapelId(e.target.value)} className="lms-select">
              <option value="">Semua Mata Pelajaran</option>
              {mapelList.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.nama}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="lms-label">Pilih Kelas</label>
            <select value={kelasId} onChange={(e) => setKelasId(e.target.value)} className="lms-select">
              <option value="">Semua Kelas</option>
              {kelasList.map((k) => (
                <option key={k._id} value={k._id}>
                  {k.nama}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="lms-label">Pilih Semester</label>
            <select value={periode} onChange={(e) => setPeriode(e.target.value)} className="lms-select">
              <option value="semua">Semua Semester</option>
              {daftarPeriode().map((p) => (
                <option key={p.kode} value={p.kode}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="lms-card p-7">
          <div className="flex items-center justify-between mb-4">
            <p className="lms-panel-title">Daftar Tugas Tersedia</p>
          </div>

          <div className="grid grid-cols-3 gap-6 mb-4">
            <div className="lms-card p-3">
              <p className="text-xl font-extrabold text-accent">{tugasList.length}</p>
              <p className="text-[10px] uppercase text-gray-500">Total Tugas</p>
            </div>
            <div className="lms-card p-3">
              <p className="text-xl font-extrabold text-accent">
                {tugasList.filter((t) => t.status === "Sudah Dinilai").length}
              </p>
              <p className="text-[10px] uppercase text-gray-500">Sudah Dinilai</p>
            </div>
            <div className="lms-card p-3">
              <p className="text-xl font-extrabold text-accent">
                {tugasList.filter((t) => t.status !== "Sudah Dinilai").length}
              </p>
              <p className="text-[10px] uppercase text-gray-500">Belum Dinilai</p>
            </div>
          </div>

          <table className="lms-table">
            <thead>
              <tr>
                <th>Tugas</th>
                <th>Kelas</th>
                <th>Deadline</th>
                <th>Status</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={5}>Memuat data...</td>
                </tr>
              )}
              {!loading && tugasList.length === 0 && (
                <tr>
                  <td colSpan={5}>Belum ada tugas yang dibuat.</td>
                </tr>
              )}
              {tugasList.map((t) => (
                <tr key={t._id}>
                  <td className="text-ink font-semibold">{t.judul}</td>
                  <td>{t.kelas?.namaKelas || "-"}</td>
                  <td>{fmtDate(t.deadline)}</td>
                  <td>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-1 rounded-sm ${
                        t.status === "Sudah Dinilai"
                          ? "bg-accent text-black"
                          : "bg-panel2 text-gray-300 border border-border1"
                      }`}
                    >
                      {t.status}
                    </span>
                  </td>
                  <td className="text-right">
                    <button
                      onClick={() => router.push(`/guru/nilai/tugas/${t._id}`)}
                      className="btn-accent-solid-sm"
                    >
                      Lihat Rekap
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lms-card p-7">
          <div className="flex items-center justify-between mb-6 gap-4">
            <p className="lms-panel-title">Tabel Rekap Nilai Akhir</p>
            {kelasId ? (
              <a
                href={`/api/guru/nilai/export?kelas=${kelasId}${mapelId ? `&mapel=${mapelId}` : ""}${periode !== "semua" ? `&periode=${periode}` : ""}`}
                className="btn-accent-solid-sm"
              >
                Unduh Excel
              </a>
            ) : (
              <span className="text-[10px] text-gray-500">Pilih satu kelas untuk mengunduh Excel</span>
            )}
          </div>

          <div className="grid grid-cols-4 gap-6 mb-4">
            <div className="lms-card p-3">
              <p className="text-xl font-extrabold text-accent">
                {rekap?.totalDinilai ?? 0}
              </p>
              <p className="text-[10px] uppercase text-gray-500">Sudah Dinilai</p>
            </div>
            <div className="lms-card p-3">
              <p className="text-xl font-extrabold text-accent">{rekap?.lengkap ?? 0}</p>
              <p className="text-[10px] uppercase text-gray-500">Lulus</p>
            </div>
            <div className="lms-card p-3">
              <p className="text-xl font-extrabold text-accent">
                {rekap?.perluPerhatian ?? 0}
              </p>
              <p className="text-[10px] uppercase text-gray-500">Perlu Perhatian</p>
            </div>
            <div className="lms-card p-3">
              <p className="text-xl font-extrabold text-accent">{rekap?.rataRata ?? 0}</p>
              <p className="text-[10px] uppercase text-gray-500">Rata-rata Nilai</p>
            </div>
          </div>

          <table className="lms-table">
            <thead>
              <tr>
                <th>Nama Siswa</th>
                <th>Nilai Tugas</th>
                <th>Nilai Ujian</th>
                <th>Status Kelulusan</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={4}>Memuat data...</td>
                </tr>
              )}
              {!loading && (rekap?.siswa.length ?? 0) === 0 && (
                <tr>
                  <td colSpan={4}>Belum ada data siswa.</td>
                </tr>
              )}
              {rekap?.siswa.map((s) => (
                <tr key={s._id}>
                  <td className="text-ink font-semibold">{s.nama}</td>
                  <td>{s.nilaiTugas ?? "-"}</td>
                  <td>{s.nilaiUjian ?? "-"}</td>
                  <td>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-1 rounded-sm ${statusColor(
                        s.status
                      )}`}
                    >
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
