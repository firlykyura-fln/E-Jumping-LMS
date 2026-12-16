"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import { useKategoriSiswa } from "@/components/siswa/useKategoriSiswa";
import { Panel, PanelTitle, Loading, OutlineBtn } from "@/components/siswa/ui";

interface UjianItem {
  _id: string;
  judul: string;
  mapel: string;
  tanggalMulai: string | null;
  durasiMenit: number;
  statusSiswa: "Aktif" | "Belum Mulai" | "Sudah Selesai" | "Berakhir";
  sedangBerjalan: boolean;
  statusNilai: "Menunggu Penilaian" | "Sudah Dinilai" | null;
}

export default function SiswaUjianPage() {
  const router = useRouter();
  const { kategori, base, label } = useKategoriSiswa();
  const [data, setData] = useState<UjianItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/siswa/ujian?kategori=${kategori}`)
      .then((r) => r.json())
      .then((d) => setData(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  }, [kategori]);

  function tanggal(d: string | null) {
    if (!d) return "-";
    return new Date(d).toLocaleString("id-ID", {
      day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
    }).replace(".", ":").replace(".", ":");
  }

  return (
    <div>
      <Topbar title={`Daftar ${label}`} />
      <div className="p-8">
        <Panel>
          <PanelTitle>{label} Aktif &amp; Mendatang</PanelTitle>
          {loading ? (
            <Loading />
          ) : (
            <table className="lms-table">
              <thead>
                <tr>
                  <th className="w-12">No</th>
                  <th>Judul {label}</th>
                  <th>Mapel</th>
                  <th>Tanggal</th>
                  <th>Durasi</th>
                  <th>Status</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {data.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-gray-500">Belum ada {label.toLowerCase()} untuk kelasmu.</td>
                  </tr>
                )}
                {data.map((u, i) => (
                  <tr key={u._id}>
                    <td className="text-xs">{i + 1}</td>
                    <td className="text-ink text-xs font-semibold">{u.judul}</td>
                    <td className="text-xs text-gray-500">{u.mapel}</td>
                    <td className="text-xs text-accent">{tanggal(u.tanggalMulai)}</td>
                    <td className="text-xs text-gray-500">{u.durasiMenit} Menit</td>
                    <td
                      className={`text-xs font-bold ${
                        u.statusSiswa === "Aktif"
                          ? "text-accent uppercase"
                          : u.statusNilai === "Sudah Dinilai"
                          ? "text-accent"
                          : u.statusSiswa === "Sudah Selesai"
                          ? "text-green-400"
                          : "text-gray-500"
                      }`}
                    >
                      {u.statusSiswa === "Berakhir"
                        ? "Sudah Berakhir"
                        : u.statusSiswa === "Sudah Selesai"
                        ? u.statusNilai || "Sudah Selesai"
                        : u.statusSiswa}
                    </td>
                    <td className="text-right">
                      {u.statusSiswa === "Aktif" && (
                        <button
                          onClick={() => router.push(`${base}/kerjakan/${u._id}`)}
                          className="btn-accent-solid-sm !text-[10px]"
                        >
                          {u.sedangBerjalan ? "Lanjutkan" : "Kerjakan"}
                        </button>
                      )}
                      {u.statusSiswa === "Belum Mulai" && <OutlineBtn disabled>Belum</OutlineBtn>}
                      {u.statusSiswa === "Berakhir" && <OutlineBtn disabled>Tutup</OutlineBtn>}
                      {u.statusSiswa === "Sudah Selesai" && (
                        <OutlineBtn onClick={() => router.push(`${base}/hasil/${u._id}`)}>
                          Lihat Status
                        </OutlineBtn>
                      )}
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
