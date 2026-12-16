"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Topbar from "@/components/Topbar";
import StatCard from "@/components/StatCard";

interface Stats {
  totalSiswa: number;
  ujianAktif: number;
  tugasAktif: number;
  proyekAktif: number;
  aktivitas: { nama: string; waktu: string; status: string }[];
}

function timeAgo(dateStr: string) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Baru saja";
  if (mins < 60) return `${mins} menit lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  return `${days} hari lalu`;
}

function statusBadge(status: string) {
  const s = status.toLowerCase();
  if (s === "selesai" || s === "berakhir") {
    return "bg-danger text-white";
  }
  if (s === "aktif" || s === "normal" || s === "berjalan") {
    return "bg-accent text-black";
  }
  return "bg-panel2 text-gray-300 border border-border1";
}

function statusBar(status: string) {
  const s = status.toLowerCase();
  if (s === "selesai" || s === "berakhir") return "bg-danger";
  if (s === "aktif" || s === "normal" || s === "berjalan") return "bg-accent";
  return "bg-gray-400";
}

export default function GuruDashboardPage() {
  const [stats, setStats] = useState<Stats>({
    totalSiswa: 0,
    ujianAktif: 0,
    tugasAktif: 0,
    proyekAktif: 0,
    aktivitas: [],
  });
  const { data: session } = useSession();
  const nama = session?.user?.name || "Guru";

  useEffect(() => {
    fetch("/api/guru/stats")
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch(() => {});
  }, []);

  const cards = [
    {
      label: "Total Siswa",
      value: stats.totalSiswa,
      icon: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="8" r="3" /><path d="M2 20c0-3.314 2.686-6 7-6s7 2.686 7 6" /><path d="M14 14.5c3.5.3 6 2.5 6 5.5" /></>,
    },
    {
      label: "Ujian Aktif",
      value: stats.ujianAktif,
      icon: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>,
    },
    {
      label: "Tugas Aktif",
      value: stats.tugasAktif,
      icon: <><rect x="5" y="4" width="14" height="18" rx="2" /><path d="M9 2h6v2H9zM9 11h6M9 15h6" /></>,
    },
    {
      label: "Proyek Aktif",
      value: stats.proyekAktif,
      icon: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /></>,
    },
  ];

  return (
    <div>
      <Topbar title="Dashboard Utama" />
      <div className="p-8 space-y-6">
        <div className="lms-hero bg-accent text-black rounded-md p-5">
          <p className="font-display font-black italic uppercase text-base tracking-wide">
            Selamat Datang, {nama}!
          </p>
          <p className="text-xs mt-1 opacity-80">
            Akses mengajar dan pantauan kurikulum E-Learning sekolah untuk kondisi hari ini.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {cards.map((c) => (
            <StatCard key={c.label} label={c.label} value={c.value} icon={c.icon} />
          ))}
        </div>

        <div className="lms-card p-7">
          <p className="lms-panel-title mb-6">Aktifitas Terakhir</p>
          <table className="lms-table">
            <thead>
              <tr>
                <th>Nama Aktivitas</th>
                <th>Waktu</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.aktivitas.length === 0 && (
                <tr>
                  <td colSpan={3}>Belum ada aktivitas.</td>
                </tr>
              )}
              {stats.aktivitas.map((a, i) => (
                <tr key={i}>
                  <td className="text-ink text-xs font-semibold">
                    <span
                      className={`inline-block w-[3px] h-3 mr-2 align-middle -skew-x-12 ${statusBar(
                        a.status
                      )}`}
                    />
                    {a.nama}
                  </td>
                  <td className="text-xs text-gray-400">{timeAgo(a.waktu)}</td>
                  <td>
                    <span
                      className={`text-[9px] font-bold uppercase px-2 py-1 rounded-sm ${statusBadge(
                        a.status
                      )}`}
                    >
                      {a.status}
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
