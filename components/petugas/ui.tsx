"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import { timeAgo } from "@/lib/waktu";

export const TIDAK_ADA = "Belum tersedia";

/* ------------------------------ Format ------------------------------ */

export function fmtTanggal(iso?: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function fmtWaktu(iso?: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export { timeAgo };

/* ------------------------------ Data ------------------------------ */

export function useFetch<T>(url: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(!!url);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!url) return;
    let batal = false;
    setLoading(true);
    setError("");
    fetch(url)
      .then(async (res) => {
        const body = await res.json().catch(() => null);
        if (!res.ok) throw new Error(body?.message || "Gagal memuat data");
        return body;
      })
      .then((body) => {
        if (!batal) setData(body);
      })
      .catch((e) => {
        if (!batal) setError(e.message || "Gagal memuat data");
      })
      .finally(() => {
        if (!batal) setLoading(false);
      });
    return () => {
      batal = true;
    };
  }, [url]);

  return { data, loading, error };
}

/* ------------------------------ Badge ------------------------------ */

type Tone = "solid" | "outline" | "danger" | "dangerSolid" | "muted" | "info";

const toneClass: Record<Tone, string> = {
  solid: "bg-accent text-black",
  outline: "border border-accent text-accent",
  danger: "border border-danger text-danger bg-danger/10",
  dangerSolid: "bg-danger text-white",
  muted: "bg-panel2 border border-border1 text-gray-400",
  info: "bg-blue-600 text-white",
};

export function Badge({
  tone = "solid",
  children,
}: {
  tone?: Tone;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-block text-[9px] font-bold uppercase tracking-wide px-2 py-1 rounded-sm whitespace-nowrap ${toneClass[tone]}`}
    >
      {children}
    </span>
  );
}

export function StatusProyek({
  status,
  portal = "kurikulum",
}: {
  status: string;
  portal?: "kurikulum" | "kepsek";
}) {
  if (status === "Berjalan") return <Badge tone="solid">Aktif</Badge>;
  if (status === "Menunggu Review") return <Badge tone="muted">Review</Badge>;
  return <Badge tone={portal === "kepsek" ? "danger" : "info"}>Selesai</Badge>;
}

export function StatusUjian({ status }: { status: string }) {
  if (status === "Selesai") return <Badge tone="solid">Selesai</Badge>;
  if (status === "Aktif") return <Badge tone="outline">Berjalan</Badge>;
  return <Badge tone="danger">Pending</Badge>;
}

export function StatusNilai({ status }: { status: string }) {
  if (status === "Lulus") return <Badge tone="solid">Lulus</Badge>;
  if (status === "Belum Lulus") return <Badge tone="dangerSolid">Remidi</Badge>;
  return <Badge tone="muted">-</Badge>;
}

/* ------------------------------ Kartu ------------------------------ */

export function Card({
  hl = false,
  className = "",
  children,
}: {
  hl?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`${hl ? "lms-card-hl" : "lms-card"} p-7 ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({ children }: { children: React.ReactNode }) {
  return <p className="lms-panel-title mb-6">{children}</p>;
}

export function StatCardLabel({
  label,
  value,
  tone = "ink",
  hl = false,
}: {
  label: string;
  value: React.ReactNode;
  tone?: "ink" | "accent" | "green";
  hl?: boolean;
}) {
  const color =
    tone === "accent" ? "text-accent" : tone === "green" ? "text-green-400" : "text-ink";
  return (
    <div className={`${hl ? "lms-card-hl" : "lms-card"} p-5`}>
      <p
        className={`text-[10px] uppercase tracking-wide font-bold ${
          tone === "ink" ? "text-gray-400" : "text-accent"
        }`}
      >
        {label}
      </p>
      <p className={`text-4xl font-extrabold mt-2 ${color}`}>{value}</p>
    </div>
  );
}

export function DetailHead({
  kicker,
  title,
  sub,
  badge,
}: {
  kicker: string;
  title: string;
  sub?: React.ReactNode;
  badge?: React.ReactNode;
}) {
  return (
    <Card hl>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-accent">
            {kicker}
          </p>
          <h2 className="mt-1 text-xl font-extrabold text-ink">{title}</h2>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        </div>
        {badge}
      </div>
    </Card>
  );
}

export function InfoRows({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl>
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="flex items-center justify-between gap-4 py-3.5 border-b border-border1/60 last:border-0 text-xs"
        >
          <dt className="text-gray-500">{label}</dt>
          <dd className="text-ink font-bold text-right">
            {value === null || value === undefined || value === "" ? (
              <span className="text-gray-500">{TIDAK_ADA}</span>
            ) : (
              value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function NoteBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-5 flex items-center gap-2 border border-border1 rounded-sm bg-panel2 px-4 py-3 text-[11px] text-gray-400">
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="text-accent shrink-0"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4M12 8h.01" />
      </svg>
      {children}
    </div>
  );
}

/* ------------------------------ Navigasi detail ------------------------------ */

export function DetailNav({
  crumbs,
  backHref,
  backLabel,
}: {
  crumbs: { label: string; href?: string }[];
  backHref: string;
  backLabel: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 mb-6">
      <nav className="text-[10px] text-gray-500 flex items-center gap-2">
        {crumbs.map((c, i) => (
          <span key={c.label} className="flex items-center gap-2">
            {i > 0 && <span>/</span>}
            {c.href ? (
              <Link href={c.href} className="hover:text-accent">
                {c.label}
              </Link>
            ) : (
              <span className="text-accent">{c.label}</span>
            )}
          </span>
        ))}
      </nav>
      <Link href={backHref} className="lms-back">
        &larr; {backLabel}
      </Link>
    </div>
  );
}

/* ------------------------------ Halaman detail ------------------------------ */

export function DetailShell({
  title,
  loading,
  error,
  children,
}: {
  title: string;
  loading: boolean;
  error: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Topbar title={title} />
      <div className="p-8">
        {loading ? (
          <p className="text-gray-500 text-sm">Memuat data...</p>
        ) : error ? (
          <p className="text-danger text-sm">{error}</p>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

/* ------------------------------ Pencarian ------------------------------ */

export function SearchBox({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative">
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="lms-search"
      />
    </div>
  );
}

/* ------------------------------ Tabel daftar ------------------------------ */

export interface Kolom {
  label: string;
  className?: string;
  render: (row: any, index: number) => React.ReactNode;
}

export function DataTablePage({
  title,
  panelTitle,
  endpoint,
  columns,
  searchLabel,
  searchPlaceholder,
  searchText,
  kelasFilter = false,
  detailHref,
  searchInPanel = false,
  footer,
}: {
  title: string;
  panelTitle: string;
  endpoint: string;
  columns: Kolom[];
  searchLabel: string;
  searchPlaceholder: string;
  searchText: (row: any) => string;
  kelasFilter?: boolean;
  detailHref?: (row: any) => string;
  searchInPanel?: boolean;
  footer?: (jumlah: number) => React.ReactNode;
}) {
  const { data, loading, error } = useFetch<any[]>(endpoint);
  const [q, setQ] = useState("");
  const [kelas, setKelas] = useState("");

  const rows = data ?? [];
  const kelasOpsi = Array.from(
    new Map(
      rows
        .filter((r) => r.kelasId)
        .map((r) => [r.kelasId, r.kelas] as [string, string])
    ).entries()
  ).sort((a, b) => a[1].localeCompare(b[1]));

  const tampil = rows.filter((r) => {
    if (kelas && r.kelasId !== kelas) return false;
    if (q && !searchText(r).toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  const kelasSelect = kelasFilter ? (
    <div>
      <label className="lms-label">Filter Kelas</label>
      <select
        value={kelas}
        onChange={(e) => setKelas(e.target.value)}
        className="lms-select"
      >
        <option value="">Semua Kelas</option>
        {kelasOpsi.map(([id, nama]) => (
          <option key={id} value={id}>
            {nama}
          </option>
        ))}
      </select>
    </div>
  ) : null;

  return (
    <div>
      <Topbar title={title} />
      <div className="p-8">
        {!searchInPanel && (
          <div className="flex items-end gap-6 mb-7">
            <div className="flex-1">
              <label className="lms-label">{searchLabel}</label>
              <SearchBox value={q} onChange={setQ} placeholder={searchPlaceholder} />
            </div>
            {kelasSelect && <div className="w-56">{kelasSelect}</div>}
          </div>
        )}

        <Card hl>
          <div className="flex items-center justify-between gap-4 mb-6">
            <p className="lms-panel-title">{panelTitle}</p>
            {searchInPanel && (
              <div className="flex items-end gap-3">
                {kelasSelect && <div className="w-44">{kelasSelect}</div>}
                <div className="w-60">
                  <SearchBox value={q} onChange={setQ} placeholder={searchPlaceholder} />
                </div>
              </div>
            )}
          </div>

          {loading ? (
            <p className="text-gray-500 text-sm py-6 text-center">Memuat data...</p>
          ) : error ? (
            <p className="text-danger text-sm py-6 text-center">{error}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="lms-table">
                <thead>
                  <tr>
                    <th className="w-12">No</th>
                    {columns.map((c) => (
                      <th key={c.label} className={c.className}>
                        {c.label}
                      </th>
                    ))}
                    {detailHref && <th className="text-right">Aksi</th>}
                  </tr>
                </thead>
                <tbody>
                  {tampil.length === 0 ? (
                    <tr>
                      <td
                        colSpan={columns.length + (detailHref ? 2 : 1)}
                        className="text-center text-gray-500 py-8"
                      >
                        Tidak ada data yang cocok.
                      </td>
                    </tr>
                  ) : (
                    tampil.map((row, i) => (
                      <tr key={row._id}>
                        <td>{i + 1}</td>
                        {columns.map((c) => (
                          <td key={c.label} className={c.className}>
                            {c.render(row, i)}
                          </td>
                        ))}
                        {detailHref && (
                          <td className="text-right">
                            <Link href={detailHref(row)} className="btn-accent-solid-sm">
                              Lihat
                            </Link>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {!loading && !error && footer && (
            <p className="text-[10px] text-gray-500 mt-3">{footer(tampil.length)}</p>
          )}
        </Card>
      </div>
    </div>
  );
}

/** Teks tebal putih untuk kolom utama tabel. */
export const Nama = ({ children }: { children: React.ReactNode }) => (
  <span className="text-ink font-bold">{children}</span>
);
