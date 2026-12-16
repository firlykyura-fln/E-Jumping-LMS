"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import { Panel, PanelTitle, Loading, OutlineBtn, labelDeadline } from "@/components/siswa/ui";

interface TugasItem {
  _id: string;
  judul: string;
  mapel: string;
  deadline: string | null;
  status: "Belum Dikumpulkan" | "Sudah Dikumpulkan" | "Sudah Dinilai";
  terlewat: boolean;
}

export default function SiswaTugasPage() {
  const router = useRouter();
  const [data, setData] = useState<TugasItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/siswa/tugas")
      .then((r) => r.json())
      .then((d) => setData(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <Topbar title="Daftar Tugas" />
      <div className="p-8">
        <Panel>
          <PanelTitle>Tugas E-Learning</PanelTitle>
          {loading ? (
            <Loading />
          ) : (
            <table className="lms-table">
              <thead>
                <tr>
                  <th className="w-12">No</th>
                  <th>Judul Tugas</th>
                  <th>Mapel</th>
                  <th>Deadline</th>
                  <th>Status</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {data.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-gray-500">Belum ada tugas.</td>
                  </tr>
                )}
                {data.map((t, i) => {
                  const belum = t.status === "Belum Dikumpulkan";
                  return (
                    <tr key={t._id}>
                      <td className="text-xs">{i + 1}</td>
                      <td className="text-ink text-xs font-semibold">{t.judul}</td>
                      <td className="text-xs text-gray-500">{t.mapel}</td>
                      <td className="text-xs text-gray-200">{belum ? labelDeadline(t.deadline) : "Selesai"}</td>
                      <td className={`text-xs font-bold ${belum ? "text-danger" : t.status === "Sudah Dinilai" ? "text-accent" : "text-green-400"}`}>
                        {t.status}
                      </td>
                      <td className="text-right">
                        {belum && !t.terlewat && (
                          <button
                            onClick={() => router.push(`/siswa/tugas/upload/${t._id}`)}
                            className="btn-accent-solid-sm !text-[10px]"
                          >
                            Upload
                          </button>
                        )}
                        {belum && t.terlewat && <OutlineBtn disabled>Terlewat</OutlineBtn>}
                        {!belum && (
                          <OutlineBtn onClick={() => router.push(`/siswa/tugas/detail/${t._id}`)}>Lihat</OutlineBtn>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </Panel>
      </div>
    </div>
  );
}
