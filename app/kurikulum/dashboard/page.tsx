"use client";

import { useSession } from "next-auth/react";
import Topbar from "@/components/Topbar";
import StatCard from "@/components/StatCard";
import { Card, CardTitle, timeAgo, useFetch } from "@/components/petugas/ui";

interface Data {
  totalSiswa: number;
  totalGuru: number;
  totalKelas: number;
  aktivitas: { id: string; teks: string; waktu: string }[];
}

export default function KurikulumDashboardPage() {
  const { data: session } = useSession();
  const { data, loading, error } = useFetch<Data>("/api/petugas/dashboard");

  const nama = session?.user?.name ?? "";

  return (
    <div>
      <Topbar title="Dashboard Kurikulum" />
      <div className="p-8 space-y-7">
        <div className="lms-hero bg-accent text-black rounded-md px-6 py-5">
          <h2 className="text-2xl font-display font-black italic uppercase tracking-wide">
            Selamat datang{nama ? ` ${nama}` : ""}!
          </h2>
          <p className="text-xs font-semibold mt-1">
            Sistem monitoring &amp; kendali mutu Kurikulum Platform E-Jumping.
          </p>
        </div>

        {error && <p className="text-danger text-sm">{error}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <StatCard
            label="Total Siswa"
            value={loading ? "-" : data?.totalSiswa ?? 0}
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
            label="Total Guru"
            value={loading ? "-" : data?.totalGuru ?? 0}
            icon={
              <>
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.418 3.582-7 8-7s8 2.582 8 7" />
              </>
            }
          />
          <StatCard
            label="Total Kelas"
            value={loading ? "-" : data?.totalKelas ?? 0}
            icon={
              <>
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14Z" />
                <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
              </>
            }
          />
        </div>

        <Card hl>
          <CardTitle>Log Aktivitas Kurikulum</CardTitle>
          {loading ? (
            <p className="text-gray-500 text-sm">Memuat data...</p>
          ) : !data || data.aktivitas.length === 0 ? (
            <p className="text-gray-500 text-sm">Belum ada aktivitas.</p>
          ) : (
            <div className="space-y-2">
              {data.aktivitas.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between gap-4 border border-border1 bg-panel2 rounded-sm px-4 py-3"
                >
                  <p className="text-xs font-semibold text-ink flex items-center gap-3">
                    <span className="inline-block w-[3px] h-3.5 bg-accent -skew-x-12" />
                    {a.teks}
                  </p>
                  <span className="text-[10px] text-gray-500 whitespace-nowrap">
                    {timeAgo(a.waktu)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
