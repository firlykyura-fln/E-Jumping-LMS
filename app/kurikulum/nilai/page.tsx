"use client";

import { useState } from "react";
import Link from "next/link";
import Topbar from "@/components/Topbar";
import {
  Card,
  CardTitle,
  StatusNilai,
  fmtWaktu,
  useFetch,
} from "@/components/petugas/ui";
import { daftarPeriode, periodeSekarang } from "@/lib/semester";

interface Opsi {
  kelas: { _id: string; namaKelas: string }[];
  mapel: string[];
}

interface Hasil {
  generatedAt: string;
  kkm: number;
  mapel: string;
  periode?: string;
  rows: {
    siswaId: string;
    nama: string;
    nis: string;
    nilaiTugas: number | null;
    nilaiUjian: number | null;
    nilaiAkhir: number | null;
    status: string;
  }[];
}

const tampil = (n: number | null) => (n === null ? "-" : n);

export default function KurikulumNilaiPage() {
  const { data: opsi } = useFetch<Opsi>("/api/petugas/nilai/opsi");
  const [mapel, setMapel] = useState("");
  const [kelas, setKelas] = useState("");
  const [periode, setPeriode] = useState(periodeSekarang().kode);
  const [hasil, setHasil] = useState<Hasil | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generate() {
    if (!mapel || !kelas) {
      setError("Pilih mapel dan kelas terlebih dahulu.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch(
        `/api/petugas/nilai?kelas=${encodeURIComponent(kelas)}&mapel=${encodeURIComponent(mapel)}&periode=${encodeURIComponent(periode)}`
      );
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || "Gagal menghitung nilai");
      setHasil(body);
    } catch (e: any) {
      setError(e.message || "Gagal menghitung nilai");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Topbar title="Generate Nilai" />
      <div className="p-8">
        <div className="flex items-end gap-4 mb-5">
          <div className="flex-1">
            <label className="lms-label">Pilih Mapel</label>
            <select
              value={mapel}
              onChange={(e) => setMapel(e.target.value)}
              className="lms-select"
            >
              <option value="">Pilih Mapel</option>
              {opsi?.mapel.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="lms-label">Pilih Kelas</label>
            <select
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              className="lms-select"
            >
              <option value="">Pilih Kelas</option>
              {opsi?.kelas.map((k) => (
                <option key={k._id} value={k._id}>
                  {k.namaKelas}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="lms-label">Semester</label>
            <select value={periode} onChange={(e) => setPeriode(e.target.value)} className="lms-select">
              <option value="semua">Semua Semester</option>
              {daftarPeriode().map((p) => (
                <option key={p.kode} value={p.kode}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={generate}
            disabled={loading}
            className="btn-accent flex-1 disabled:opacity-60"
          >
            {loading ? "Menghitung..." : "Generate Nilai Akhir"}
          </button>
        </div>

        {error && <p className="text-danger text-xs mb-4">{error}</p>}

        <Card hl>
          <div className="flex items-center justify-between gap-4">
            <CardTitle>Nilai Akhir Generated</CardTitle>
            {hasil && (
              <a
                href={`/api/petugas/nilai/export?kelas=${encodeURIComponent(kelas)}&mapel=${encodeURIComponent(hasil.mapel)}&periode=${encodeURIComponent(periode)}`}
                className="btn-accent-solid-sm"
              >
                Unduh Excel
              </a>
            )}
          </div>
          {!hasil ? (
            <p className="text-gray-500 text-sm text-center py-8">
              Pilih mapel dan kelas, lalu klik Generate Nilai Akhir.
            </p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="lms-table">
                  <thead>
                    <tr>
                      <th className="w-12">No</th>
                      <th>Nama Siswa</th>
                      <th>Nilai Tugas &amp; Kuis</th>
                      <th>Nilai Ujian</th>
                      <th>Nilai Akhir</th>
                      <th>Status</th>
                      <th className="text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hasil.rows.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center text-gray-500 py-8">
                          Belum ada siswa di kelas ini.
                        </td>
                      </tr>
                    ) : (
                      hasil.rows.map((r, i) => (
                        <tr key={r.siswaId}>
                          <td>{i + 1}</td>
                          <td className="text-ink font-bold">{r.nama}</td>
                          <td>{tampil(r.nilaiTugas)}</td>
                          <td>{tampil(r.nilaiUjian)}</td>
                          <td
                            className={`font-extrabold ${
                              r.status === "Belum Lulus" ? "text-danger" : "text-accent"
                            }`}
                          >
                            {tampil(r.nilaiAkhir)}
                          </td>
                          <td>
                            <StatusNilai status={r.status} />
                          </td>
                          <td className="text-right">
                            <Link
                              href={`/kurikulum/nilai/detail/${r.siswaId}?mapel=${encodeURIComponent(hasil.mapel)}&periode=${encodeURIComponent(periode)}`}
                              className="lms-back"
                            >
                              Lihat
                            </Link>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <p className="text-[10px] text-gray-500 mt-3">
                Dihitung {fmtWaktu(hasil.generatedAt)} dari nilai tugas dan ujian terbaru. Semester: {hasil.periode || "-"}. KKM {hasil.kkm}.
              </p>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
