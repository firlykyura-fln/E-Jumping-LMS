"use client";

import { Fragment, useCallback, useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import StatCard from "@/components/StatCard";
import { Badge, Card, CardTitle, NoteBar, SearchBox } from "@/components/petugas/ui";

interface Log {
  _id: string;
  createdAt: string;
  aktorNama: string;
  aktorUsername: string;
  aktorRole: string;
  aktorJabatan?: string;
  aksi: string;
  kategori: string;
  target?: string;
  detail?: string;
  level: "info" | "warning" | "danger";
  status: "berhasil" | "ditolak" | "gagal";
  metode?: string;
  path?: string;
  ip?: string;
  userAgent?: string;
}

interface Data {
  items: Log[];
  total: number;
  page: number;
  pages: number;
  stat: { aktivitas24Jam: number; ditolak7Hari: number; loginGagal7Hari: number };
}

const NAMA_PERAN: Record<string, string> = {
  admin: "Admin",
  guru: "Guru",
  siswa: "Siswa",
  petugas: "Petugas",
  "-": "Tidak login",
};

const GARIS: Record<Log["level"], string> = {
  danger: "border-l-4 border-danger",
  warning: "border-l-4 border-amber-400",
  info: "border-l-4 border-transparent",
};

function StatusBadge({ status }: { status: Log["status"] }) {
  if (status === "berhasil") return <Badge tone="solid">Berhasil</Badge>;
  if (status === "ditolak") return <Badge tone="dangerSolid">Ditolak</Badge>;
  return <Badge tone="danger">Gagal</Badge>;
}

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

export default function AdminRiwayatPage() {
  const [q, setQ] = useState("");
  const [qTunda, setQTunda] = useState("");
  const [level, setLevel] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [dari, setDari] = useState("");
  const [sampai, setSampai] = useState("");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [terbuka, setTerbuka] = useState<string | null>(null);

  // tunda pencarian 300 ms agar tidak memanggil API di tiap huruf
  useEffect(() => {
    const t = setTimeout(() => {
      setQTunda(q);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const query = useCallback(() => {
    const sp = new URLSearchParams();
    if (qTunda) sp.set("q", qTunda);
    if (level) sp.set("level", level);
    if (role) sp.set("role", role);
    if (status) sp.set("status", status);
    if (dari) sp.set("from", dari);
    if (sampai) sp.set("to", sampai);
    return sp;
  }, [qTunda, level, role, status, dari, sampai]);

  const muat = useCallback(
    async (diam = false) => {
      if (!diam) setLoading(true);
      try {
        const sp = query();
        sp.set("page", String(page));
        sp.set("limit", "20");
        const res = await fetch(`/api/admin/riwayat?${sp.toString()}`);
        const body = await res.json();
        if (!res.ok) throw new Error(body.message || "Gagal memuat riwayat");
        setData(body);
        setError("");
      } catch (e: any) {
        setError(e.message || "Gagal memuat riwayat");
      } finally {
        setLoading(false);
      }
    },
    [query, page]
  );

  useEffect(() => {
    muat();
  }, [muat]);

  // segarkan otomatis tiap 30 detik
  useEffect(() => {
    const t = setInterval(() => muat(true), 30_000);
    return () => clearInterval(t);
  }, [muat]);

  function reset() {
    setQ("");
    setQTunda("");
    setLevel("");
    setRole("");
    setStatus("");
    setDari("");
    setSampai("");
    setPage(1);
  }

  function ubahFilter(fn: () => void) {
    fn();
    setPage(1);
  }

  const linkExcel = `/api/admin/riwayat/export?${query().toString()}`;

  return (
    <div>
      <Topbar title="Riwayat Aktivitas" />
      <div className="p-8 space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <StatCard
            label="Aktivitas 24 Jam Terakhir"
            value={data ? data.stat.aktivitas24Jam : "-"}
            icon={
              <>
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5M12 7v5l3 2" />
              </>
            }
          />
          <StatCard
            label="Akses Ditolak (7 Hari)"
            value={data ? data.stat.ditolak7Hari : "-"}
            icon={
              <>
                <circle cx="12" cy="12" r="9" />
                <path d="m5.6 5.6 12.8 12.8" />
              </>
            }
          />
          <StatCard
            label="Login Gagal (7 Hari)"
            value={data ? data.stat.loginGagal7Hari : "-"}
            icon={
              <>
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </>
            }
          />
        </div>

        <Card hl>
          <div className="flex items-center justify-between gap-4 mb-6">
            <CardTitle>Riwayat Aktivitas Semua Pengguna</CardTitle>
            <a href={linkExcel} className="btn-accent-solid-sm whitespace-nowrap">
              Unduh Excel
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-6">
            <div className="md:col-span-2">
              <label className="lms-label">Cari</label>
              <SearchBox
                value={q}
                onChange={setQ}
                placeholder="Nama, username, aktivitas, IP..."
              />
            </div>
            <div>
              <label className="lms-label">Level</label>
              <select
                value={level}
                onChange={(e) => ubahFilter(() => setLevel(e.target.value))}
                className="lms-select"
              >
                <option value="">Semua</option>
                <option value="info">Normal</option>
                <option value="warning">Peringatan</option>
                <option value="danger">Bahaya</option>
              </select>
            </div>
            <div>
              <label className="lms-label">Peran</label>
              <select
                value={role}
                onChange={(e) => ubahFilter(() => setRole(e.target.value))}
                className="lms-select"
              >
                <option value="">Semua</option>
                <option value="admin">Admin</option>
                <option value="guru">Guru</option>
                <option value="siswa">Siswa</option>
                <option value="petugas">Petugas</option>
                <option value="-">Tidak login</option>
              </select>
            </div>
            <div>
              <label className="lms-label">Status</label>
              <select
                value={status}
                onChange={(e) => ubahFilter(() => setStatus(e.target.value))}
                className="lms-select"
              >
                <option value="">Semua</option>
                <option value="berhasil">Berhasil</option>
                <option value="ditolak">Ditolak</option>
                <option value="gagal">Gagal</option>
              </select>
            </div>
            <div className="flex items-end">
              <button type="button" onClick={reset} className="lms-back w-full justify-center">
                Reset
              </button>
            </div>
            <div>
              <label className="lms-label">Dari Tanggal</label>
              <input
                type="date"
                value={dari}
                onChange={(e) => ubahFilter(() => setDari(e.target.value))}
                className="lms-search !pl-3"
              />
            </div>
            <div>
              <label className="lms-label">Sampai Tanggal</label>
              <input
                type="date"
                value={sampai}
                onChange={(e) => ubahFilter(() => setSampai(e.target.value))}
                className="lms-search !pl-3"
              />
            </div>
          </div>

          {error && <p className="text-danger text-sm mb-4">{error}</p>}

          <div className="overflow-x-auto">
            <table className="lms-table">
              <thead>
                <tr>
                  <th className="w-44">Waktu</th>
                  <th>Pengguna</th>
                  <th>Aktivitas</th>
                  <th>Status</th>
                  <th>Alamat IP</th>
                  <th className="w-10" />
                </tr>
              </thead>
              <tbody>
                {loading && !data ? (
                  <tr>
                    <td colSpan={6} className="text-center text-gray-500 py-10">
                      Memuat riwayat...
                    </td>
                  </tr>
                ) : !data || data.items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center text-gray-500 py-10">
                      Tidak ada aktivitas yang cocok dengan filter.
                    </td>
                  </tr>
                ) : (
                  data.items.map((x) => (
                    <Fragment key={x._id}>
                      <tr
                        onClick={() => setTerbuka(terbuka === x._id ? null : x._id)}
                        className={`cursor-pointer ${GARIS[x.level]}`}
                      >
                        <td className="text-xs text-gray-400 whitespace-nowrap">
                          {fmt(x.createdAt)}
                        </td>
                        <td>
                          <p className="text-ink font-bold text-xs">{x.aktorNama}</p>
                          <p className="text-[10px] text-gray-500 mt-0.5">
                            {x.aktorUsername ? `@${x.aktorUsername} · ` : ""}
                            {NAMA_PERAN[x.aktorRole] || x.aktorRole}
                            {x.aktorJabatan ? ` (${x.aktorJabatan})` : ""}
                          </p>
                        </td>
                        <td>
                          <p
                            className={`text-xs font-semibold ${
                              x.level === "danger" ? "text-danger" : "text-ink"
                            }`}
                          >
                            {x.aksi}
                          </p>
                          {x.target && (
                            <p className="text-[10px] text-gray-500 mt-0.5">
                              Target: {x.target}
                            </p>
                          )}
                        </td>
                        <td>
                          <StatusBadge status={x.status} />
                        </td>
                        <td className="text-xs text-gray-400">{x.ip || "-"}</td>
                        <td className="text-gray-500 text-xs">
                          {terbuka === x._id ? "▲" : "▼"}
                        </td>
                      </tr>
                      {terbuka === x._id && (
                        <tr>
                          <td colSpan={6} className="!py-4 bg-panel2">
                            <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-[11px]">
                              <div>
                                <dt className="text-gray-500 inline">Metode &amp; alamat: </dt>
                                <dd className="text-ink inline font-mono">
                                  {x.metode || "-"} {x.path || ""}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-gray-500 inline">Kategori: </dt>
                                <dd className="text-ink inline">{x.kategori}</dd>
                              </div>
                              {x.detail && (
                                <div className="md:col-span-2">
                                  <dt className="text-gray-500 inline">Detail: </dt>
                                  <dd className="text-ink inline">{x.detail}</dd>
                                </div>
                              )}
                              <div className="md:col-span-2">
                                <dt className="text-gray-500 inline">Browser: </dt>
                                <dd className="text-ink inline break-all">
                                  {x.userAgent || "-"}
                                </dd>
                              </div>
                            </dl>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {data && (
            <div className="flex items-center justify-between gap-4 mt-6">
              <p className="text-[11px] text-gray-500">
                {data.total} catatan · Halaman {data.page} dari {data.pages}
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={data.page <= 1}
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  className="lms-back disabled:opacity-40"
                >
                  &larr; Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={data.page >= data.pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="lms-back disabled:opacity-40"
                >
                  Berikutnya &rarr;
                </button>
              </div>
            </div>
          )}
        </Card>

        <NoteBar>
          Riwayat ini hanya bisa ditambah. Tidak ada menu untuk mengubah atau menghapusnya,
          sehingga bisa dipakai sebagai bukti bila ada perubahan tanpa izin. Klik satu baris
          untuk melihat detailnya.
        </NoteBar>
      </div>
    </div>
  );
}
