"use client";

import { useState } from "react";
import Topbar from "@/components/Topbar";
import { Card, CardTitle, fmtTanggal, useFetch } from "@/components/petugas/ui";

interface Data {
  laporan: {
    _id: string;
    nama: string;
    tipe: string;
    kelasNama: string;
    semester: string;
    createdAt: string;
  }[];
  kelas: { _id: string; namaKelas: string }[];
  tipe: string[];
  semester: { kode: string; label: string }[];
}

export default function KepsekDownloadLaporanPage() {
  const [muat, setMuat] = useState(0);
  const { data, loading, error } = useFetch<Data>(`/api/petugas/laporan?m=${muat}`);

  const [kelas, setKelas] = useState("");
  const [semester, setSemester] = useState("");
  const [tipe, setTipe] = useState("");
  const [proses, setProses] = useState(false);
  const [pesan, setPesan] = useState("");
  const [gagal, setGagal] = useState("");

  const semesterDipakai = semester || data?.semester[0]?.kode || "";
  const tipeDipakai = tipe || data?.tipe[0] || "";

  async function generate() {
    setGagal("");
    setPesan("");
    setProses(true);
    try {
      const res = await fetch("/api/petugas/laporan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipe: tipeDipakai, kelas, semester: semesterDipakai }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || "Gagal membuat laporan");
      setPesan(`Laporan ${body.nama} berhasil dibuat.`);
      setMuat((n) => n + 1);
    } catch (e: any) {
      setGagal(e.message || "Gagal membuat laporan");
    } finally {
      setProses(false);
    }
  }

  return (
    <div>
      <Topbar title="Download Laporan" />
      <div className="p-8 space-y-7">
        <Card hl>
          <p className="lms-panel-title mb-6">Pengaturan Report Generator</p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            <div>
              <label className="lms-label">Pilih Kelas</label>
              <select value={kelas} onChange={(e) => setKelas(e.target.value)} className="lms-select">
                <option value="">Semua Kelas</option>
                {data?.kelas.map((k) => (
                  <option key={k._id} value={k._id}>
                    {k.namaKelas}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="lms-label">Pilih Semester</label>
              <select
                value={semesterDipakai}
                onChange={(e) => setSemester(e.target.value)}
                className="lms-select"
              >
                {data?.semester.map((s) => (
                  <option key={s.kode} value={s.kode}>
                    {s.label}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-gray-500 mt-1">
                Berlaku untuk laporan Nilai Akhir dan Data Siswa. Summary Proyek selalu mencakup semua semester.
              </p>
            </div>
            <div>
              <label className="lms-label">Tipe Laporan</label>
              <select
                value={tipeDipakai}
                onChange={(e) => setTipe(e.target.value)}
                className="lms-select"
              >
                {data?.tipe.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={generate}
              disabled={proses || !data}
              className="btn-accent disabled:opacity-60"
            >
              {proses ? "Membuat..." : "Generate Laporan"}
            </button>
          </div>
          {pesan && <p className="text-green-400 text-xs mt-3">{pesan}</p>}
          {gagal && <p className="text-danger text-xs mt-3">{gagal}</p>}
        </Card>

        <Card>
          <CardTitle>Laporan Tersedia</CardTitle>
          {loading && !data ? (
            <p className="text-gray-500 text-sm">Memuat data...</p>
          ) : error ? (
            <p className="text-danger text-sm">{error}</p>
          ) : !data || data.laporan.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-6">
              Belum ada laporan. Klik Generate Laporan untuk membuat yang pertama.
            </p>
          ) : (
            <table className="lms-table">
              <thead>
                <tr>
                  <th className="w-12">No</th>
                  <th>Nama Laporan</th>
                  <th>Tipe</th>
                  <th>Tanggal Generate</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {data.laporan.map((l, i) => (
                  <tr key={l._id}>
                    <td>{i + 1}</td>
                    <td className="text-ink font-bold">{l.nama}</td>
                    <td>{l.tipe}</td>
                    <td>{fmtTanggal(l.createdAt)}</td>
                    <td className="text-right">
                      <a
                        href={`/api/petugas/laporan/${l._id}/download`}
                        className="btn-accent-solid-sm"
                      >
                        Download
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </div>
  );
}
