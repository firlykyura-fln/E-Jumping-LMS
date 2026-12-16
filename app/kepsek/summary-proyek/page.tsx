"use client";

import Topbar from "@/components/Topbar";
import { Card, CardTitle, StatCardLabel, useFetch } from "@/components/petugas/ui";

interface Data {
  total: number;
  aktif: number;
  selesai: number;
  perKelas: {
    kelas: string;
    diberikan: number;
    dalamProses: number;
    selesai: number;
    rasio: number;
  }[];
}

export default function KepsekSummaryProyekPage() {
  const { data, loading, error } = useFetch<Data>("/api/petugas/summary-proyek");

  return (
    <div>
      <Topbar title="Summary Proyek" />
      <div className="p-8 space-y-7">
        {error && <p className="text-danger text-sm">{error}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <StatCardLabel hl label="Total Proyek" value={loading ? "-" : data?.total ?? 0} />
          <StatCardLabel label="Proyek Aktif" tone="accent" value={loading ? "-" : data?.aktif ?? 0} />
          <StatCardLabel label="Proyek Selesai" tone="green" value={loading ? "-" : data?.selesai ?? 0} />
        </div>

        <Card>
          <CardTitle>Rasio Penyelesaian Proyek Per-Kelas</CardTitle>
          {loading ? (
            <p className="text-gray-500 text-sm">Memuat data...</p>
          ) : !data || data.perKelas.length === 0 ? (
            <p className="text-gray-500 text-sm">Belum ada proyek.</p>
          ) : (
            <table className="lms-table">
              <thead>
                <tr>
                  <th>Kelas</th>
                  <th>Proyek Diberikan</th>
                  <th>Dalam Proses</th>
                  <th>Rasio Selesai</th>
                </tr>
              </thead>
              <tbody>
                {data.perKelas.map((r) => (
                  <tr key={r.kelas}>
                    <td className="text-ink font-bold">{r.kelas}</td>
                    <td>{r.diberikan} Proyek</td>
                    <td>{r.dalamProses} Proyek</td>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-40 rounded-full bg-border1 overflow-hidden">
                          <div
                            className="h-full bg-accent"
                            style={{ width: `${r.rasio}%` }}
                          />
                        </div>
                        <span className="text-accent font-bold text-xs">{r.rasio}%</span>
                      </div>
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
