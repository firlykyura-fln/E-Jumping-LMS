"use client";

import { useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import { Panel, PanelTitle, Loading } from "@/components/siswa/ui";

interface Item {
  id: string;
  jenis: "Tugas" | "Kuis" | "Ujian";
  judul: string;
  mapel: string;
  waktu: string;
  status: "Sedang Dikerjakan" | "Sudah Dikumpulkan" | "Menunggu Penilaian" | "Sudah Dinilai";
}

const statusStyle: Record<Item["status"], string> = {
  "Sedang Dikerjakan": "border border-blue-500 text-blue-300",
  "Sudah Dikumpulkan": "border border-green-500 text-green-400",
  "Menunggu Penilaian": "border border-amber-400 text-amber-300",
  "Sudah Dinilai": "bg-accent text-black",
};

const FILTER = ["Semua", "Tugas", "Kuis", "Ujian"] as const;

function waktu(d: string) {
  return new Date(d).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function RiwayatAktivitasPage() {
  const [data, setData] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<(typeof FILTER)[number]>("Semua");

  useEffect(() => {
    fetch("/api/siswa/riwayat")
      .then((r) => r.json())
      .then((d) => setData(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  }, []);

  const tampil = data.filter((i) => filter === "Semua" || i.jenis === filter);

  return (
    <div>
      <Topbar title="Riwayat Aktivitas" />
      <div className="p-8">
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <PanelTitle>Riwayat Aktivitas Belajar</PanelTitle>
            <div className="flex gap-2">
              {FILTER.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`text-[10px] font-bold uppercase px-3 py-1.5 rounded-sm border ${
                    filter === f
                      ? "bg-accent text-black border-accent"
                      : "border-gray-600 text-gray-300 hover:border-accent hover:text-accent"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <Loading />
          ) : (
            <table className="lms-table">
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Jenis</th>
                  <th>Kegiatan</th>
                  <th>Mapel</th>
                  <th className="text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {tampil.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-gray-500">
                      Belum ada aktivitas.
                    </td>
                  </tr>
                )}
                {tampil.map((i) => (
                  <tr key={i.id}>
                    <td className="text-xs text-gray-400 whitespace-nowrap">{waktu(i.waktu)}</td>
                    <td className="text-xs text-gray-300">{i.jenis}</td>
                    <td className="text-ink text-xs font-semibold">{i.judul}</td>
                    <td className="text-xs text-gray-500">{i.mapel}</td>
                    <td className="text-right">
                      <span className={`text-[9px] font-bold uppercase px-2 py-1 rounded-sm ${statusStyle[i.status]}`}>
                        {i.status}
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
