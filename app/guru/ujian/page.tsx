"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

interface UjianItem {
  _id: string;
  judul: string;
  kelas: { namaKelas: string } | null;
  tanggalMulai?: string;
  durasiMenit?: number;
  tipeUjian?: string;
  status: string;
}

function fmtDate(d?: string) {
  if (!d) return "-";
  return new Date(d).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function statusBadge(status: string) {
  if (status === "Aktif") return "bg-accent text-black";
  if (status === "Selesai") return "bg-danger text-white";
  return "bg-panel2 text-gray-300 border border-border1";
}

export default function GuruUjianListPage() {
  const router = useRouter();
  const [data, setData] = useState<UjianItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    const res = await fetch("/api/guru/ujian?kategori=ujian");
    setData(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus ujian ini?")) return;
    await fetch(`/api/guru/ujian/${id}`, { method: "DELETE" });
    loadData();
  }

  const filtered = data.filter((u) =>
    u.judul.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <Topbar title="Ujian" />
      <div className="p-8">
        <div className="flex items-center gap-4 mb-4">
          <input
            type="text"
            placeholder="Masukkan judul ujian..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 lms-input bg-panel2 px-3 border border-border1 rounded-sm"
          />
          <button
            onClick={() => router.push("/guru/ujian/buat")}
            className="btn-accent whitespace-nowrap"
          >
            + Buat Ujian
          </button>
        </div>

        <div className="lms-card p-7">
          <p className="lms-panel-title mb-6">Tabel Ujian</p>
          <table className="lms-table">
            <thead>
              <tr>
                <th className="w-10">No</th>
                <th>Judul Ujian</th>
                <th>Kelas</th>
                <th>Mulai</th>
                <th>Durasi</th>
                <th>Status</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7}>Memuat data...</td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7}>Belum ada data ujian.</td>
                </tr>
              )}
              {filtered.map((u, i) => (
                <tr key={u._id}>
                  <td>{i + 1}</td>
                  <td className="text-ink font-semibold">
                    {u.judul}
                    {u.tipeUjian && (
                      <span className="ml-2 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-sm border border-accent text-accent">
                        {u.tipeUjian}
                      </span>
                    )}
                  </td>
                  <td>{u.kelas?.namaKelas || "-"}</td>
                  <td>{fmtDate(u.tanggalMulai)}</td>
                  <td>{u.durasiMenit} Mnt</td>
                  <td>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-1 rounded-sm ${statusBadge(
                        u.status
                      )}`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="text-right space-x-2 whitespace-nowrap">
                    <button
                      onClick={() => router.push(`/guru/ujian/edit/${u._id}`)}
                      className="btn-accent-solid-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => router.push(`/guru/ujian/soal/${u._id}`)}
                      className="btn-accent-solid-sm"
                    >
                      Soal
                    </button>
                    <button
                      onClick={() => router.push(`/guru/ujian/koreksi/${u._id}`)}
                      className="btn-accent-solid-sm"
                    >
                      Koreksi
                    </button>
                    <button
                      onClick={() => handleDelete(u._id)}
                      className="btn-danger-solid"
                    >
                      Hapus
                    </button>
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
