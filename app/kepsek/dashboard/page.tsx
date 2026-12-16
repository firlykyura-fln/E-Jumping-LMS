"use client";

import { useSession } from "next-auth/react";
import Topbar from "@/components/Topbar";
import StatCard from "@/components/StatCard";
import {
  Card,
  CardTitle,
  StatusProyek,
  fmtTanggal,
  useFetch,
} from "@/components/petugas/ui";

interface Data {
  totalSiswa: number;
  totalGuru: number;
  totalProyek: number;
  proyekTerbaru: {
    _id: string;
    judul: string;
    guru: string;
    deadline: string | null;
    status: string;
  }[];
}

export default function KepsekDashboardPage() {
  const { data: session } = useSession();
  const { data, loading, error } = useFetch<Data>("/api/petugas/dashboard");
  const nama = session?.user?.name ?? "";

  return (
    <div>
      <Topbar title="Dashboard Kepsek" />
      <div className="p-8 space-y-7">
        <div className="lms-hero bg-accent text-black rounded-md px-6 py-5">
          <h2 className="text-2xl font-display font-black italic uppercase tracking-wide">
            Selamat datang{nama ? ` ${nama}` : ""}!
          </h2>
          <p className="text-xs font-semibold mt-1">
            Pantau perkembangan proyek sekolah di E-Jumping secara real-time.
          </p>
        </div>

        {error && <p className="text-danger text-sm">{error}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <StatCard
            label="Total Siswa"
            value={loading ? "-" : data?.totalSiswa ?? 0}
            icon={
              <>
                <path d="M22 10 12 5 2 10l10 5 10-5Z" />
                <path d="M6 12v5c0 1.657 2.686 3 6 3s6-1.343 6-3v-5" />
              </>
            }
          />
          <StatCard
            label="Total Guru"
            value={loading ? "-" : data?.totalGuru ?? 0}
            icon={
              <>
                <circle cx="9" cy="8" r="3" />
                <circle cx="17" cy="8" r="3" />
                <path d="M2 20c0-3.314 2.686-6 7-6s7 2.686 7 6" />
                <path d="M14 14.5c3.5.3 6 2.5 6 5.5" />
              </>
            }
          />
          <StatCard
            label="Total Proyek"
            value={loading ? "-" : data?.totalProyek ?? 0}
            icon={
              <>
                <rect x="3" y="7" width="18" height="13" rx="2" />
                <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
              </>
            }
          />
        </div>

        <Card hl>
          <CardTitle>Proyek Terbaru</CardTitle>
          {loading ? (
            <p className="text-gray-500 text-sm">Memuat data...</p>
          ) : !data || data.proyekTerbaru.length === 0 ? (
            <p className="text-gray-500 text-sm">Belum ada proyek.</p>
          ) : (
            <div className="space-y-2">
              {data.proyekTerbaru.map((p) => (
                <div
                  key={p._id}
                  className="flex items-center justify-between gap-4 border border-border1 bg-panel2 rounded-sm px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-block w-[3px] h-8 bg-accent -skew-x-12" />
                    <div>
                      <p className="text-xs font-extrabold text-ink">{p.judul}</p>
                      <p className="text-[10px] text-gray-500 mt-0.5">
                        Dibuat oleh {p.guru} &bull; Deadline: {fmtTanggal(p.deadline)}
                      </p>
                    </div>
                  </div>
                  <StatusProyek status={p.status} portal="kepsek" />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
