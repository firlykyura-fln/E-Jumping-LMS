"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Topbar from "@/components/Topbar";
import { Panel, PanelTitle, Loading, relTime } from "@/components/siswa/ui";

interface DashboardData {
  tugasTertunda: number;
  proyekAktif: number;
  ujianMendatang: number;
  sudahDikerjakan: number;
  aktivitas: { nama: string; waktu: string; status: string }[];
  belumPunyaKelas?: boolean;
}

const statusStyle: Record<string, string> = {
  SEGERA: "bg-danger text-white",
  DEADLINE: "border border-gray-500 text-gray-300",
  TERSEDIA: "bg-blue-600 text-white",
  DINILAI: "bg-accent text-black",
};

const barColor: Record<string, string> = {
  SEGERA: "bg-danger",
  DEADLINE: "bg-gray-400",
  TERSEDIA: "bg-blue-500",
  DINILAI: "bg-accent",
};

function IconBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-10 h-10 rounded-sm border border-accent/60 text-accent flex items-center justify-center shrink-0">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </div>
  );
}

export default function SiswaDashboardPage() {
  const { data: session } = useSession();
  const nama = session?.user?.name || "Siswa";
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch("/api/siswa/dashboard")
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);

  const cards = [
    {
      label: "Tugas Tertunda",
      value: data?.tugasTertunda ?? 0,
      icon: <><rect x="5" y="4" width="14" height="18" rx="2" /><path d="M9 2h6v2H9zM9 11h6M9 15h6" /></>,
    },
    {
      label: "Proyek Aktif",
      value: data?.proyekAktif ?? 0,
      icon: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /></>,
    },
    {
      label: "Ujian Mendatang",
      value: data?.ujianMendatang ?? 0,
      icon: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>,
    },
    {
      label: "Sudah Dikerjakan",
      value: data?.sudahDikerjakan ?? 0,
      icon: <><path d="M22 10 12 5 2 10l10 5 10-5Z" /><path d="M6 12v5c0 1.657 2.686 3 6 3s6-1.343 6-3v-5" /></>,
    },
  ];

  return (
    <div>
      <Topbar title="Dashboard Utama" />
      <div className="p-8 space-y-6">
        <div className="lms-hero bg-accent text-black rounded-md p-5">
          <p className="font-display font-black italic uppercase text-lg tracking-wide">Selamat Datang {nama}!</p>
          <p className="text-xs mt-1 font-medium">
            Aktivitas belajar dan tugas kurikulum E-Learning kamu hari ini. Tetap semangat!
          </p>
        </div>

        {data?.belumPunyaKelas && (
          <p className="text-sm text-danger">
            Akunmu belum terdaftar di kelas mana pun. Hubungi admin sekolah.
          </p>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {cards.map((c) => (
            <div key={c.label} className="lms-card p-5 flex items-center gap-4">
              <IconBox>{c.icon}</IconBox>
              <div>
                <p className="text-2xl font-extrabold text-ink leading-none">{c.value}</p>
                <p className="text-[10px] uppercase text-gray-400 tracking-wide mt-1.5">
                  {c.label}
                </p>
              </div>
            </div>
          ))}
        </div>

        <Panel>
          <PanelTitle>Aktifitas Terakhir</PanelTitle>
          {!data ? (
            <Loading />
          ) : (
            <table className="lms-table">
              <thead>
                <tr>
                  <th>Detail Aktivitas</th>
                  <th>Waktu</th>
                  <th className="text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.aktivitas.length === 0 && (
                  <tr>
                    <td colSpan={3} className="text-gray-500">
                      Belum ada aktivitas.
                    </td>
                  </tr>
                )}
                {data.aktivitas.map((a, i) => (
                  <tr key={i}>
                    <td className="text-ink text-xs font-semibold">
                      <span className={`inline-block w-[3px] h-3 mr-2 align-middle -skew-x-12 ${barColor[a.status] || "bg-accent"}`} />
                      {a.nama}
                    </td>
                    <td className="text-xs text-gray-400">{relTime(a.waktu)}</td>
                    <td className="text-right">
                      <span className={`text-[9px] font-bold uppercase px-2 py-1 rounded-sm ${statusStyle[a.status] || "bg-panel2"}`}>
                        {a.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
      </div>
    </div>
  );
}
