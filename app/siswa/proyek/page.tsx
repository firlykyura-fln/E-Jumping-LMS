"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import { Panel, PanelTitle, Loading, OutlineBtn, fmtTanggal, statusProyekClass } from "@/components/siswa/ui";

interface ProyekItem {
  _id: string;
  judul: string;
  kelas: string;
  deadline: string | null;
  status: string;
}

export default function SiswaProyekPage() {
  const router = useRouter();
  const [data, setData] = useState<ProyekItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/siswa/proyek")
      .then((r) => r.json())
      .then((d) => setData(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <Topbar title="Daftar Proyek" />
      <div className="p-8">
        <Panel>
          <PanelTitle>Proyek Kurikulum Merdeka</PanelTitle>
          {loading ? (
            <Loading />
          ) : (
            <table className="lms-table">
              <thead>
                <tr>
                  <th className="w-12">No</th>
                  <th>Judul Proyek</th>
                  <th>Kelas</th>
                  <th>Deadline</th>
                  <th>Status Proyek</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {data.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-gray-500">Belum ada proyek untuk kelasmu.</td>
                  </tr>
                )}
                {data.map((p, i) => (
                  <tr key={p._id}>
                    <td className="text-xs">{i + 1}</td>
                    <td className="text-ink text-xs font-semibold">{p.judul}</td>
                    <td className="text-xs text-gray-500">{p.kelas}</td>
                    <td className="text-xs text-gray-200">
                      {p.status === "Selesai" ? "Lewat" : p.deadline ? fmtTanggal(p.deadline) : "-"}
                    </td>
                    <td className={`text-xs font-bold ${statusProyekClass[p.status] || ""}`}>{p.status}</td>
                    <td className="text-right">
                      <OutlineBtn onClick={() => router.push(`/siswa/proyek/detail/${p._id}`)}>Detail</OutlineBtn>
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
